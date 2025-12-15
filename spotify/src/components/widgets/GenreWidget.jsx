'use client';

import { useState, useEffect } from 'react';

// Hardcoded list from the assignment
const ALL_GENRES = [
  'acoustic', 'afrobeat', 'alt-rock', 'alternative', 'ambient', 'anime',
  'black-metal', 'bluegrass', 'blues', 'bossanova', 'brazil', 'breakbeat',
  'british', 'cantopop', 'chicago-house', 'children', 'chill', 'classical',
  'club', 'comedy', 'country', 'dance', 'dancehall', 'death-metal',
  'deep-house', 'detroit-techno', 'disco', 'disney', 'drum-and-bass', 'dub',
  'dubstep', 'edm', 'electro', 'electronic', 'emo', 'folk', 'forro', 'french',
  'funk', 'garage', 'german', 'gospel', 'goth', 'grindcore', 'groove',
  'grunge', 'guitar', 'happy', 'hard-rock', 'hardcore', 'hardstyle',
  'heavy-metal', 'hip-hop', 'house', 'idm', 'indian', 'indie', 'indie-pop',
  'industrial', 'iranian', 'j-dance', 'j-idol', 'j-pop', 'j-rock', 'jazz',
  'k-pop', 'kids', 'latin', 'latino', 'malay', 'mandopop', 'metal',
  'metal-misc', 'metalcore', 'minimal-techno', 'movies', 'mpb', 'new-age',
  'new-release', 'opera', 'pagode', 'party', 'philippines-opm', 'piano',
  'pop', 'pop-film', 'post-dubstep', 'power-pop', 'progressive-house',
  'psych-rock', 'punk', 'punk-rock', 'r-n-b', 'rainy-day', 'reggae',
  'reggaeton', 'road-trip', 'rock', 'rock-n-roll', 'rockabilly', 'romance',
  'sad', 'salsa', 'samba', 'sertanejo', 'show-tunes', 'singer-songwriter',
  'ska', 'sleep', 'songwriter', 'soul', 'soundtracks', 'spanish', 'study',
  'summer', 'swedish', 'synth-pop', 'tango', 'techno', 'trance', 'trip-hop',
  'turkish', 'work-out', 'world-music',
];

export default function GenreWidget({ selectedGenres, onGenreChange }) {
  const [genres, setGenres] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Optional: simple text filter (search)
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    try {
      setGenres(ALL_GENRES);
      setIsLoading(false);
    } catch (err) {
      console.error('Error loading genres:', err);
      setError('Failed to load genres');
      setIsLoading(false);
    }
  }, []);

  const handleSelect = (genre) => {
    const newSelection = selectedGenres.includes(genre)
      ? selectedGenres.filter(g => g !== genre)
      : [...selectedGenres, genre];

    // Enforce max 5 selected
    if (!selectedGenres.includes(genre) && selectedGenres.length >= 5) {
      return;
    }

    onGenreChange(newSelection);
  };

  const filteredGenres = genres.filter(g =>
    g.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) return <p className="text-white">Loading genres...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="p-4 bg-gray-800 rounded-lg shadow-xl">
      <h3 className="text-xl font-semibold text-white mb-4">
        1. Select Genres (Up to 5)
      </h3>

      <input
        type="text"
        placeholder="Search genres..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="w-full mb-3 px-3 py-2 rounded bg-gray-700 text-white placeholder-gray-400 outline-none focus:ring-2 focus:ring-green-500"
      />

      <div className="flex flex-wrap gap-2 max-h-64 overflow-y-auto pr-2">
        {filteredGenres.map(genre => (
          <button
            key={genre}
            onClick={() => handleSelect(genre)}
            disabled={
              !selectedGenres.includes(genre) && selectedGenres.length >= 5
            }
            className={`
              px-3 py-1 rounded-full text-sm font-medium transition-colors duration-200
              ${selectedGenres.includes(genre)
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }
              ${
                !selectedGenres.includes(genre) && selectedGenres.length >= 5
                  ? 'opacity-50 cursor-not-allowed'
                  : ''
              }
            `}
          >
            {genre.charAt(0).toUpperCase() +
              genre.slice(1).replace('-', ' ')}
          </button>
        ))}
      </div>
    </div>
  );
}