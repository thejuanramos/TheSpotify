'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

// Lib functions
import { getMyProfile, generatePlaylist } from '../../lib/spotify';
import { isAuthenticated, logout } from '../../lib/auth';

// Components - ALL 4 WIDGETS
import GenreSelector from '../../components/widgets/GenreWidget.jsx';
import PopularityWidget from '../../components/widgets/PopularityWidget.jsx';
import DecadeWidget from '../../components/widgets/DecadeWidget.jsx';
import ArtistWidget from '../../components/widgets/ArtistWidget.jsx';

export default function DashboardPage() {
  const router = useRouter();

  // User/profile state
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);

  // Widget selections - ALL 4
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [popularity, setPopularity] = useState([0, 100]);
  const [selectedDecades, setSelectedDecades] = useState([]);
  const [selectedArtists, setSelectedArtists] = useState([]);

  // Playlist state
  const [playlist, setPlaylist] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState(null);

  // 1. Authentication check + load profile
  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/');
      return;
    }

    async function fetchProfile() {
      try {
        const userProfile = await getMyProfile();
        setProfile(userProfile);
      } catch (err) {
        console.error('Error fetching profile:', err);
        setError(err.message || 'Failed to load profile data.');
        if (err.message.includes('Token')) {
          logout();
          router.push('/');
        }
      }
    }

    fetchProfile();
  }, [router]);

  // 2. Widget handlers - ALL 4
  const handleGenreChange = (newGenres) => {
    setSelectedGenres(newGenres);
  };

  const handlePopularityChange = (newRange) => {
    setPopularity(newRange);
  };

  const handleDecadeChange = (newDecades) => {
    setSelectedDecades(newDecades);
  };

  const handleArtistChange = (newArtists) => {
    setSelectedArtists(newArtists);
  };

  // 3. Playlist generation - ALL 4 FILTERS
  const handleGeneratePlaylist = async () => {
    setIsGenerating(true);
    setGenError(null);
    try {
      const tracks = await generatePlaylist({
        artists: selectedArtists,
        genres: selectedGenres,
        decades: selectedDecades,
        popularity: popularity,
      });
      setPlaylist(tracks);
    } catch (err) {
      console.error('Error generating playlist:', err);
      setGenError(err.message || 'Failed to generate playlist');
    } finally {
      setIsGenerating(false);
    }
  };

  // 4. Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl text-red-500 mb-4">Error Loading Dashboard</h1>
          <p className="mb-6">Failed to load data: {error}</p>
          <button
            onClick={logout}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  // 5. Loading state
  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-xl">Loading profile...</p>
        </div>
      </div>
    );
  }

  // 6. Main dashboard
  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <header className="flex justify-between items-center mb-10">
        <h1 className="text-4xl font-extrabold text-green-400">Spotify Mixer</h1>
        <div className="flex items-center space-x-4">
          <span className="text-lg">
            Welcome, {profile?.display_name || 'User'}!
          </span>
          <button
            onClick={logout}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-semibold mb-8">Mixer Preferences</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-8 mb-10">
          <GenreSelector selectedGenres={selectedGenres} onGenreChange={handleGenreChange} />
          <PopularityWidget popularity={popularity} onPopularityChange={handlePopularityChange} />
          <DecadeWidget selectedDecades={selectedDecades} onDecadeChange={handleDecadeChange} />
          <ArtistWidget selectedArtists={selectedArtists} onArtistChange={handleArtistChange} />
        </div>

        <div className="text-center mb-8">
          <button
            onClick={handleGeneratePlaylist}
            disabled={isGenerating || (selectedGenres.length === 0 && selectedArtists.length === 0)}
            className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-black font-bold px-12 py-5 rounded-full text-xl shadow-2xl hover:shadow-green-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? '🎵 Generating playlist...' : '🎵 Generate Playlist'}
          </button>
        </div>

        {genError && (
          <div className="mb-8 p-6 bg-red-900/30 border border-red-500/50 rounded-xl">
            <p className="text-red-300 text-lg">{genError}</p>
          </div>
        )}

        {playlist.length > 0 && (
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 mb-12">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-3xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
                Generated Playlist ({playlist.length} tracks)
              </h3>
            </div>
            
            <div className="max-h-96 overflow-y-auto space-y-4">
              {playlist.map((track) => (
                <div
                  key={track.id}
                  className="flex items-center gap-4 p-6 bg-gray-900/50 hover:bg-gray-900/70 rounded-2xl transition-all border border-gray-700/50 hover:border-green-500/50"
                >
                  {track.album?.images?.[2]?.url && (
                    <img
                      src={track.album.images[2].url}
                      alt={track.name}
                      className="w-16 h-16 object-cover rounded-xl flex-shrink-0 shadow-lg"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-lg truncate">{track.name}</p>
                    <p className="text-gray-300 truncate mb-1">
                      {(track.artists || []).map((a) => a.name).join(', ')}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-400">
                      <span>Popularity: <strong>{track.popularity}</strong></span>
                      <span>{new Date(track.album.release_date).getFullYear()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 🎉 DANCING GIF - SHOWS WHEN PLAYLIST GENERATED */}
        {playlist.length > 0 && (
          <div className="mt-16 text-center py-12">
            <img 
              src="/dance.gif" 
              alt="Grooving to your playlist!" 
              className="w-40 h-40 mx-auto animate-pulse drop-shadow-2xl rounded-2xl"
            />
            <p className="text-2xl font-bold bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent mt-6">
              Perfect playlist ready!
            </p>
          </div>
        )}

        {/* Debug info */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
          <div className="bg-gray-800 p-4 rounded-xl">
            <p className="text-gray-400">Genres</p>
            <p className="font-mono">{selectedGenres.length || 0}</p>
          </div>
          <div className="bg-gray-800 p-4 rounded-xl">
            <p className="text-gray-400">Artists</p>
            <p className="font-mono">{selectedArtists.length || 0}</p>
          </div>
          <div className="bg-gray-800 p-4 rounded-xl">
            <p className="text-gray-400">Decades</p>
            <p className="font-mono">{selectedDecades.length || 0}</p>
          </div>
          <div className="bg-gray-800 p-4 rounded-xl">
            <p className="text-gray-400">Popularity</p>
            <p className="font-mono">{popularity[0]}-{popularity[1]}</p>
          </div>
        </div>
      </main>
    </div>
  );
}
