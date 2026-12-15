import { forwardRef, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * The Studia brand icon as four interlocking jigsaw fragments.
 *
 * Each fragment renders the original artwork — the favicon (782×782) clipped
 * by its own jigsaw path — so the four together reproduce the logo exactly:
 * the blue squircle, the lightbulb, the graduation cap. Nothing is redrawn,
 * recoloured or replaced with generic puzzle graphics.
 *
 * SVG clipping is used rather than `clip-path: polygon()` because the tabs are
 * cubic curves, which stay smooth at every size.
 */

export const PIECE_PATHS = [
  "M0 20Q0 0 20 0H50V20C60 20 60 30 50 30V50H30C30 40 20 40 20 50H0Z",
  "M50 0H80Q100 0 100 20V50H80C80 58 70 58 70 50H50V30C60 30 60 20 50 20Z",
  "M0 50H20C20 40 30 40 30 50H50V70C60 70 60 80 50 80V100H20Q0 100 0 80Z",
  "M50 50H70C70 58 80 58 80 50H100V80Q100 100 80 100H50V80C60 80 60 70 50 70Z",
] as const;

export const PIECE_COUNT = PIECE_PATHS.length;

/** Centre point of each fragment inside the 100×100 source logo. */
export const PIECE_CENTRES = [
  { x: 26, y: 26 },
  { x: 74, y: 26 },
  { x: 26, y: 74 },
  { x: 74, y: 74 },
] as const;

export const LOGO_SRC = `${import.meta.env.BASE_URL}favicon.png`;
export const LOGO_ASPECT = 1;

interface PieceProps {
  index: number;
  className?: string;
  style?: CSSProperties;
  size?: number;
  padded?: boolean;
}

/** One fragment, sized by its parent (100% of the logo box). */
export const PuzzlePiece = forwardRef<SVGSVGElement, PieceProps>(
  function PuzzlePiece({ index, className, style, size, padded = false }, ref) {
    const d = PIECE_PATHS[index];
    const clipId = `studia-fragment-${index}${padded ? "-pad" : ""}`;
    return (
      <svg
        ref={ref}
        viewBox={padded ? "-12 -12 124 124" : "0 0 100 100"}
        width={size}
        height={size}
        className={cn(
          size ? "block" : "absolute inset-0 h-full w-full",
          "will-change-transform",
          className,
        )}
        style={style}
        aria-hidden
        focusable="false"
      >
        <defs>
          <clipPath id={clipId}>
            <path d={d} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <image
            href={LOGO_SRC}
            x={0}
            y={0}
            width={100}
            height={100}
            preserveAspectRatio="none"
          />
        </g>
        <path
          d={d}
          fill="none"
          stroke={padded ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.5)"}
          strokeWidth={padded ? 1.2 : 0.8}
          strokeLinejoin="round"
        />
      </svg>
    );
  },
);

/** The untouched icon (nav slot, footer, reduced-motion fallback). */
export function BrandIcon({
  className,
  alt = "",
}: {
  className?: string;
  alt?: string;
}) {
  return (
    <img
      src={LOGO_SRC}
      alt={alt}
      className={cn("block object-cover", className)}
      draggable={false}
    />
  );
}
