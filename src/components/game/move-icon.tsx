import type { Move } from "@/lib/strategies/types";

type Size = 14 | 24 | 32;

interface MoveIconProps {
  move: Move;
  size?: Size;
  className?: string;
}

const SIZES: Record<Size, number> = { 14: 14, 24: 24, 32: 32 };

export function MoveIcon({ move, size = 24, className }: MoveIconProps) {
  const px = SIZES[size];
  if (move === "cooperate") {
    return (
      <svg
        width={px}
        height={px}
        viewBox="0 0 24 24"
        fill="none"
        className={className}
        aria-label="Cooperate"
      >
        <circle
          cx="12"
          cy="12"
          r="7"
          className="fill-[#2d4a6b] dark:fill-[#6b8fc4]"
        />
      </svg>
    );
  }
  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-label="Compete"
    >
      <path
        d="M12 4L20.66 19H3.34L12 4Z"
        className="fill-[#8b2d2d] dark:fill-[#c46b6b]"
      />
    </svg>
  );
}
