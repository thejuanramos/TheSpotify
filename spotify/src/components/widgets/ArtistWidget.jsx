'use client';

import { useState } from 'react';
import { searchSpotify } from '../../lib/spotify';

export default function ArtistWidget({ selectedArtists, onArtistChange }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    setSearchError(null);
    try {
      const artists = await searchSpotify(searchTerm, 'artist');
      setSearchResults(artists.slice(0, 10));
    } catch (err) {
      setSearchError('Search failed');
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelect = (artist) => {
    const newSelection = selectedArtists.some(a => a.id === artist.id)
      ? selectedArtists.filter(a => a.id !== artist.id)
      : [...selectedArtists, artist];

    if (newSelection.length > 5) return;

    onArtistChange(newSelection);
  };

  return (
    <div className="p-6 bg-gray-800 rounded-xl shadow-2xl border border-gray-700">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        🎤 Artists (Max 5)
        <span className="text-sm bg-indigo-600 px-2 py-1 rounded-full">
          {selectedArtists.length}/5
        </span>
      </h3>

      {/* FIXED SEARCH INPUT - Button stays inside box */}
      <div className="flex gap-1 mb-4 w-full">
        <input
          type="text"
          placeholder="Search artists..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          className="flex-1 px-3 py-2 rounded-lg bg-gray-700 text-white placeholder-gray-400 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm min-w-0"
        />
        <button
          onClick={handleSearch}
          disabled={isSearching || !searchTerm.trim()}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm whitespace-nowrap flex-shrink-0"
        >
          {isSearching ? '...' : 'Search'}
        </button>
      </div>

      {searchError && <p className="text-red-400 text-sm mb-4">{searchError}</p>}

      {searchResults.length > 0 && (
        <div className="mb-4 max-h-40 overflow-y-auto p-2 bg-gray-900/50 rounded-lg space-y-2">
          {searchResults.map(artist => (
            <button
              key={artist.id}
              onClick={() => handleSelect(artist)}
              className={`
                w-full flex items-center gap-3 p-3 rounded-lg transition-all
                ${selectedArtists.some(a => a.id === artist.id)
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600 hover:shadow-md'
                }
              `}
            >
              <img
                src={artist.images[2]?.url || artist.images[0]?.url || '/placeholder.svg'}
                alt={artist.name}
                className="w-10 h-10 rounded-full object-cover flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{artist.name}</p>
                <p className="text-xs text-gray-400">
                  {artist.genres?.join(', ') || 'Various genres'}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {selectedArtists.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-gray-400 mb-2">Selected:</p>
          {selectedArtists.map(artist => (
            <div key={artist.id} className="flex items-center gap-2 p-2 bg-indigo-500/20 rounded-lg">
              <img
                src={artist.images[2]?.url || artist.images[0]?.url}
                alt={artist.name}
                className="w-6 h-6 rounded-full"
              />
              <span className="text-sm font-medium truncate flex-1">{artist.name}</span>
              <button
                onClick={() => handleSelect(artist)}
                className="text-indigo-300 hover:text-indigo-200 text-xs px-2 py-1 rounded hover:bg-indigo-600"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
