'use client';

import React from 'react';

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      aria-hidden="true"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
    </svg>
  );
}

export default function StarRating({
  value,
  onChange,
  readOnly = false,
}: {
  value: number;
  onChange?: (next: number) => void;
  readOnly?: boolean;
}) {
  const filledColor = 'text-blue-600';
  const emptyColor = 'text-slate-300';

  return (
    <div className="flex" style={{ gap: 2 }}>
      {Array.from({ length: 5 }).map((_, idx) => {
        const starValue = idx + 1;
        const filled = starValue <= value;
        const colorClass = filled ? filledColor : emptyColor;
        return (
          <button
            key={starValue}
            type="button"
            disabled={readOnly}
            onClick={() => onChange?.(starValue)}
            className={`p-0.5 transition ${colorClass} ${readOnly ? 'cursor-default' : 'cursor-pointer hover:text-blue-700'}`}
            aria-label={`Rate ${starValue} stars`}
          >
            <StarIcon filled={filled} />
          </button>
        );
      })}
    </div>
  );
}

