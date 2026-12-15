import { PIECE_COUNT, PuzzlePiece } from "@/components/landing/PuzzleLogo";
import { PUZZLE_BOX_SIZE } from "@/lib/puzzleMotion";

export function PuzzleLayer({
  reduced,
  onPieceRef,
}: {
  reduced: boolean;
  onPieceRef: (index: number, node: HTMLDivElement | null) => void;
}) {
  if (reduced) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
    >
      {Array.from({ length: PIECE_COUNT }, (_, i) => (
        <div
          key={i}
          ref={(node) => onPieceRef(i, node)}
          className="absolute left-0 top-0 will-change-transform"
          style={{ width: PUZZLE_BOX_SIZE, height: PUZZLE_BOX_SIZE }}
        >
          <PuzzlePiece index={i} size={PUZZLE_BOX_SIZE} padded />
        </div>
      ))}
    </div>
  );
}
