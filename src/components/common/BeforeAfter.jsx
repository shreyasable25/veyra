import { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import Img from './Img';

export default function BeforeAfter({ before, after, alt = '' }) {
  const [pos, setPos] = useState(50);
  return (
    <div className="ba">
      <Img src={after} alt={`After: ${alt}`} />
      <div className="ba__before" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <Img src={before} alt={`Before: ${alt}`} />
      </div>
      <div className="ba__handle" style={{ left: `${pos}%` }}>
        <span className="ba__knob">
          <MoveHorizontal />
        </span>
      </div>
      <span className="badge badge--dark ba__label ba__label--before">Before</span>
      <span className="badge badge--dark ba__label ba__label--after">After</span>
      <input type="range" min="0" max="100" value={pos} onChange={(e) => setPos(Number(e.target.value))} aria-label="Drag to compare before and after" />
    </div>
  );
}
