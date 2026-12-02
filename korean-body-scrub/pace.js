// How hard the guest feels the mitt: board units per ms, smoothed over about a quarter second.
// Board units keep it the same on a small phone and a big monitor, and the time-based smoothing
// keeps it comparable at 60 Hz and 120 Hz touch.
export const PAIN = 1.6;
export const PACE_TAU = 250;

export function nextPace(pace, dist, dt) {
  if (dt > 250) return 0;
  return pace + (dist / dt - pace) * (1 - Math.exp(-dt / PACE_TAU));
}

// comfort lost over dt ms at this pace (the per-flinch knock is added by the game)
export function painLoss(pace, dt) {
  return pace > PAIN ? (pace - PAIN) * 12 * (dt / 1000) : 0;
}
