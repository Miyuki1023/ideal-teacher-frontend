"use client";

import { Star } from "lucide-react";

interface StarRatingProps {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
  onChange?: (rating: number) => void;
}

export function StarRating({
  value,
  max = 5,
  size = "md",
  interactive = false,
  onChange,
}: StarRatingProps) {
  const iconSize =
    size === "sm" ? "h-3.5 w-3.5" : size === "lg" ? "h-6 w-6" : "h-4 w-4";

  return (
    <div
      className="inline-flex items-center gap-0.5"
      role={interactive ? "radiogroup" : undefined}
      aria-label={interactive ? "Calificación en estrellas" : `Calificación ${value} de ${max}`}
    >
      {Array.from({ length: max }).map((_, idx) => {
        const starNum = idx + 1;
        const filled = starNum <= Math.round(value);

        if (interactive) {
          return (
            <button
              key={starNum}
              type="button"
              role="radio"
              aria-checked={value === starNum}
              aria-label={`${starNum} estrella${starNum > 1 ? "s" : ""}`}
              onClick={() => onChange?.(starNum)}
              className="rounded p-0.5 transition-transform hover:scale-110"
            >
              <Star
                className={`${iconSize} ${
                  starNum <= value
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-300 dark:text-slate-600"
                }`}
                aria-hidden="true"
              />
            </button>
          );
        }

        return (
          <Star
            key={starNum}
            className={`${iconSize} ${
              filled
                ? "fill-amber-400 text-amber-400"
                : "text-slate-300 dark:text-slate-600"
            }`}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}
