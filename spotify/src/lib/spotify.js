import { getAccessToken, refreshAccessToken, logout } from './auth';

/**
 * Executes an authenticated request to the Spotify Web API.
 */
async function spotifyRequest(endpoint, method = 'GET', body = null) {
  let token = getAccessToken();

  if (!token) {
    token = await refreshAccessToken();
    if (!token) {
      logout();
      throw new Error("Session expired. Please log in again.");
    }
  }

  const url = `https://api.spotify.com/v1${endpoint}`;
  const headers = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  let config = {
    method,
    headers,
    body: body ? JSON.stringify(body) : null,
  };

  let response = await fetch(url, config);

  if (response.status === 401) {
    console.warn('Token expired. Refreshing...');
    const newToken = await refreshAccessToken();
    if (newToken) {
      config.headers['Authorization'] = `Bearer ${newToken}`;
      response = await fetch(url, config);
    } else {
      logout();
      throw new Error("Token refresh failed.");
    }
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error?.message || `API Error: ${response.status}`);
  }

  if (response.status === 204) return null;
  return response.json();
}

// EXPORTED FUNCTIONS
export async function getMyProfile() {
  return spotifyRequest('/me');
}

export async function searchSpotify(query, type) {
  if (!query || !type) return [];
  const endpoint = `/search?q=${encodeURIComponent(query)}&type=${type}&limit=50`;
  const data = await spotifyRequest(endpoint);
  return data[`${type}s`]?.items || [];
}

/**
 * PRIORITIZED PLAYLIST GENERATION:
 * 1. Favorite artists first (top tracks)
 * 2. Genre search filler
 * 3. Apply all filters
 */
export async function generatePlaylist(preferences) {
  const { artists, genres, decades, popularity } = preferences;
  let favoriteArtistTracks = []; // PRIORITY 1
  let genreTracks = [];          // Backup

  // 1. FAVORITE ARTISTS TOP TRACKS (highest priority)
  if (artists && artists.length > 0) {
    for (const artist of artists) {
      try {
        const data = await spotifyRequest(`/artists/${artist.id}/top-tracks?market=US`);
        favoriteArtistTracks.push(...(data.tracks || []));
      } catch (err) {
        console.warn(`Failed to get top tracks for ${artist.name}:`, err);
      }
    }
  }

  // 2. Genre search (backup/filler)
  if (genres && genres.length > 0) {
    for (const genre of genres) {
      try {
        const data = await spotifyRequest(`/search?type=track&q=genre:${encodeURIComponent(genre)}&limit=20`);
        genreTracks.push(...(data.tracks?.items || []));
      } catch (err) {
        console.warn(`Genre search failed for ${genre}:`, err);
      }
    }
  }

  // 3. COMBINE: Favorites FIRST, then genre tracks
  const combinedTracks = [...favoriteArtistTracks, ...genreTracks];

  // Deduplicate by ID
  let uniqueTracks = Array.from(
    new Map(combinedTracks.map(track => [track.id, track])).values()
  );

  // 4. Filter by popularity
  if (popularity && popularity.length === 2) {
    const [min, max] = popularity;
    uniqueTracks = uniqueTracks.filter(
      track => track.popularity >= min && track.popularity <= max
    );
  }

  // 5. Filter by decade (exact decade only)
  if (decades && decades.length > 0) {
    uniqueTracks = uniqueTracks.filter(track => {
      try {
        const releaseDate = track.album?.release_date;
        if (!releaseDate) return false;
        
        let year;
        if (releaseDate.includes('-')) {
          year = parseInt(releaseDate.split('-')[0]);
        } else {
          year = parseInt(releaseDate);
        }
        
        return decades.some(decadeStr => {
          const decadeStart = parseInt(decadeStr);
          return year >= decadeStart && year < decadeStart + 10;
        });
      } catch (e) {
        return false;
      }
    });
  }

  // Return top 30
  return uniqueTracks.slice(0, 30);
}
