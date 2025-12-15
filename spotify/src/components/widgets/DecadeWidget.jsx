'use client';

import { useState } from 'react';

const DECADES = ['1960', '1970', '1980', '1990', '2000', '2010', '2020'];

export default function DecadeWidget({ selectedDecades, onDecadeChange }) {
  const handleToggle = (decade) => {
    const newSelection = selectedDecades.includes(decade)
      ? selectedDecades.filter(d => d !== decade)
      : [...selectedDecades, decade];
    
    onDecadeChange(newSelection);
  };

  return (
    <div className="p-6 bg-gray-800 rounded-xl shadow-2xl border border-gray-700">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        📅 Decades (Up to 3)
        <span className="text-sm bg-purple-600 px-2 py-1 rounded-full">
          {selectedDecades.length}/3
        </span>
      </h3>
      
      <div className="grid grid-cols-3 gap-3 max-h-48 overflow-y-auto p-2 bg-gray-900/50 rounded-lg">
        {DECADES.map(decade => (
          <button
            key={decade}
            onClick={() => handleToggle(decade)}
            disabled={!selectedDecades.includes(decade) && selectedDecades.length >= 3}
            className={`
              px-4 py-3 rounded-lg font-semibold transition-all duration-200 text-sm
              ${selectedDecades.includes(decade)
                ? 'bg-purple-600 text-white hover:bg-purple-700 shadow-md shadow-purple-600/25'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600 hover:shadow-md'
              }
              ${!selectedDecades.includes(decade) && selectedDecades.length >= 3 
                ? 'opacity-50 cursor-not-allowed' 
                : ''
              }
            `}
          >
            {decade}s
          </button>
        ))}
      </div>
      
      {selectedDecades.length > 0 && (
        <div className="mt-4 p-3 bg-gray-900/50 rounded-lg">
          <p className="text-xs text-gray-400 mb-1">Selected:</p>
          <div className="flex flex-wrap gap-1">
            {selectedDecades.map(decade => (
              <span key={decade} className="px-2 py-1 bg-purple-500/30 text-xs rounded-full text-purple-200">
                {decade}s
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
