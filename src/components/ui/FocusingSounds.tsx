import { motion } from "framer-motion";
import { Play, Pause, Square, Volume2, Repeat } from "lucide-react";
import { useSounds } from "@/store/SoundContext";
import { useTheme } from "@/store/ThemeContext";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

/**
 * "Focusing Sounds" panel — a self-contained audio player for ambient study
 * sounds. Fully independent from the Focus clocks/timers. Uses the shared
 * SoundProvider's single Audio element so only one sound plays at a time.
 *
 * Visually: numbered paper tiles with a quiet play glyph; the active tile
 * flips to ink and shows its transport state. Loop, transport and volume are
 * neutral controls with the same 10px radius as the rest of the app.
 */
export function FocusingSounds() {
  const {
    sounds,
    currentSound,
    isPlaying,
    loopEnabled,
    volume,
    errorMsg,
    toggle,
    stop,
    toggleLoop,
    setVolume,
  } = useSounds();
  const { reducedMotion } = useTheme();

  return (
    <Card>
      <div className="p-5 border-b border-border-default flex items-center gap-2">
        <Volume2 className="w-4 h-4 text-brand-500" />
        <h3 className="font-display text-base font-medium text-fg">
          Focusing Sounds
        </h3>
      </div>
      <div className="p-5 space-y-4">
        {sounds.length === 0 ? (
          <p className="text-sm text-fg-muted text-center py-4">
            No sounds available.
          </p>
        ) : (
          <>
            {/* Sound list */}
            <div className="grid grid-cols-1 gap-2">
              {sounds.map((s, i) => {
                const active = currentSound === s.url;
                const playing = active && isPlaying;
                return (
                  <motion.button
                    key={s.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.3,
                      delay: reducedMotion ? 0 : i * 0.04,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    onClick={() => toggle(s.url)}
                    className={cn(
                      "group flex items-center gap-3 p-2.5 rounded-[10px] border text-left transition-colors duration-150",
                      active
                        ? "bg-ink text-bg-elevated border-ink"
                        : "border-border-default bg-bg-elevated hover:border-border-strong",
                    )}
                    aria-label={`${s.name}${playing ? " — playing" : ""}${active && !playing ? " - paused" : ""}`}
                  >
                    <span
                      className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center shrink-0 border transition-colors",
                        active
                          ? "border-transparent bg-white/15 text-current"
                          : "border-border-default text-fg-muted group-hover:text-fg group-hover:border-border-strong",
                      )}
                    >
                      {playing ? (
                        <Pause className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5 ml-0.5" />
                      )}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span
                        className={cn(
                          "block text-sm font-medium truncate",
                          active ? "text-current" : "text-fg",
                        )}
                      >
                        {s.name}
                      </span>
                      {active && (
                        <span className="block text-[11px] opacity-70">
                          {playing ? "Playing" : "Paused"}
                        </span>
                      )}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            {/* Controls */}
            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-border-default">
              {/* Play / Stop */}
              <div className="flex items-center gap-2">
                <motion.button
                  onClick={() => currentSound && toggle(currentSound)}
                  disabled={!currentSound}
                  whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                  className="w-9 h-9 rounded-[10px] bg-ink text-bg-elevated flex items-center justify-center disabled:opacity-40 disabled:pointer-events-none hover:bg-brand-700 transition-colors"
                  aria-label={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 ml-0.5" />
                  )}
                </motion.button>
                <motion.button
                  onClick={stop}
                  disabled={!currentSound}
                  whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                  className="w-9 h-9 rounded-[10px] bg-bg-muted text-fg-muted hover:text-danger hover:bg-danger/10 flex items-center justify-center disabled:opacity-40 disabled:pointer-events-none transition-colors"
                  aria-label="Stop"
                >
                  <Square className="w-4 h-4" />
                </motion.button>
              </div>

              {/* Loop toggle */}
              <button
                onClick={toggleLoop}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 h-9 rounded-[10px] text-sm font-medium border transition-colors",
                  loopEnabled
                    ? "bg-ink text-bg-elevated border-ink"
                    : "text-fg-muted border-border-default hover:text-fg hover:border-border-strong",
                )}
                aria-pressed={loopEnabled}
              >
                <Repeat className="w-4 h-4" />
                Loop
              </button>

              {/* Volume */}
              <div className="flex items-center gap-2 ml-auto min-w-[120px]">
                <Volume2 className="w-4 h-4 text-fg-subtle shrink-0" />
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="w-full accent-ink"
                  aria-label="Volume"
                />
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs text-danger bg-danger/5 border border-danger/20 rounded-lg p-2.5">
                {errorMsg}
              </p>
            )}
          </>
        )}
      </div>
    </Card>
  );
}
