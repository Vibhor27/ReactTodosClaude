import { useEffect, type CSSProperties } from 'react';

export const BURST_MS = 900;
const PIECES = 14;

interface Props {
  id: number;
  x: number;
  y: number;
  /** Must be stable between renders, or the timer restarts. */
  onDone: (id: number) => void;
}

/** A confetti burst centred on a point in the window. Purely decorative. */
export function Burst({ id, x, y, onDone }: Props) {
  useEffect(() => {
    const timer = setTimeout(() => onDone(id), BURST_MS);
    return () => clearTimeout(timer);
  }, [id, onDone]);

  return (
    <div className="burst" data-testid="burst" aria-hidden="true" style={{ left: x, top: y }}>
      {Array.from({ length: PIECES }, (_, index) => {
        const angle = (index / PIECES) * 2 * Math.PI;
        const distance = index % 2 ? 42 : 68;
        const style = {
          '--dx': `${Math.cos(angle) * distance}px`,
          '--dy': `${Math.sin(angle) * distance}px`,
        } as CSSProperties;
        return <i key={index} style={style} />;
      })}
    </div>
  );
}
