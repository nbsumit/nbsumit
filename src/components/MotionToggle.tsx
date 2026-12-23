import { Pause, Play } from 'lucide-react';
import { setPaused, usePaused } from '../motion/pause';

/** Stops or restarts everything on the page that moves by itself. */
export function MotionToggle() {
  const paused = usePaused();
  return (
    <button type="button" className="motion-toggle" onClick={() => setPaused(!paused)}>
      {paused ? <Play size={13} strokeWidth={1.8} aria-hidden="true" /> : <Pause size={13} strokeWidth={1.8} aria-hidden="true" />}
      <span>{paused ? 'Play motion' : 'Pause motion'}</span>
    </button>
  );
}
