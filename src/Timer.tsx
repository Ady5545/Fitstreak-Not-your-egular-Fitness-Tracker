import { useState, useEffect } from "react";

// Recompute elapsed time from timestamps even after a background tab wakes.
export function Timer() {
  const [start, setStart] = useState<number | null>(null);
  const [saved, save] = useState(0);
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    if (start === null) return;
    const id = setInterval(() => tick(Date.now()), 250);
    return () => clearInterval(id);
  }, [start]);
  const ms = saved + (start === null ? 0 : Math.max(0, now - start));
  const seconds = Math.floor(ms / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="timer">
      <button
        type="button"
        onClick={() => {
          const t = Date.now();
          if (start === null) {
            tick(t);
            setStart(t);
          } else {
            save(saved + Math.max(0, t - start));
            setStart(null);
          }
        }}
      >
        {start !== null ? "Pause" : saved ? "Resume" : "Start timer"}
      </button>
      <output role="timer">
        {pad(Math.floor(seconds / 60))}:{pad(seconds % 60)}
      </output>
      {start === null && saved > 0 && (
        <>
          <button type="button" onClick={() => save(0)}>
            Reset
          </button>
          {seconds > 0 && (
            <button
              type="button"
              onClick={(e) => {
                const input = e.currentTarget.form!.elements.namedItem(
                  "minutes",
                ) as HTMLInputElement;
                input.value = String(Math.round((seconds / 60) * 100) / 100);
                input.focus();
              }}
            >
              Use time
            </button>
          )}
        </>
      )}
    </div>
  );
}
