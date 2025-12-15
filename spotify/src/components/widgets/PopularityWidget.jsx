'use client';

const OPTIONS = [
  { id: 'underground', label: 'Underground (0–50)', range: [0, 50] },
  { id: 'popular', label: 'Popular (50–80)', range: [50, 80] },
  { id: 'mainstream', label: 'Mainstream (80–100)', range: [80, 100] },
];

export default function PopularityWidget({ popularity, onPopularityChange }) {
  // Determine current selection based on incoming range
  const currentId =
    popularity[0] === 0 && popularity[1] === 50
      ? 'underground'
      : popularity[0] === 50 && popularity[1] === 80
      ? 'popular'
      : popularity[0] === 80 && popularity[1] === 100
      ? 'mainstream'
      : null;

  const handleClick = (option) => {
    onPopularityChange(option.range);
  };

  return (
    <div className="p-6 bg-gray-800 rounded-xl shadow-2xl border border-gray-700">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        🎚️ Popularity
      </h3>

      <div className="space-y-3">
        {OPTIONS.map((opt) => (
          <button
            key={opt.id}
            onClick={() => handleClick(opt)}
            className={`
              w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all
              ${currentId === opt.id
                ? 'bg-green-600 text-white shadow-md shadow-green-500/30'
                : 'bg-gray-700 text-gray-200 hover:bg-gray-600'
              }
            `}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <p className="mt-4 text-xs text-gray-400">
        Current range: {popularity[0]}–{popularity[1]}
      </p>
    </div>
  );
}
