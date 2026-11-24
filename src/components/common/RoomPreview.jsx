import { textureStyle } from './Texture';
import { cx } from '../../utils/helpers';

/**
 * Stylised CSS room scene — a back wall, a floor in perspective and a
 * furniture silhouette. Used to preview floors, wall colours and studio picks.
 */
export default function RoomPreview({ floor, wall = '#EDE5D8', wallTexture, accent = '#6B4A33', room = 'Living room', light = 'warm', className, caption }) {
  const floorStyle = floor ? textureStyle(floor) : { background: '#C9B18F' };
  const wallStyle = wallTexture ? textureStyle(wallTexture) : { background: wall };
  return (
    <figure className={cx('room-preview', className)}>
      <div className="room-preview__wall" style={wallStyle} />
      <div className="room-preview__window" />
      <div className="room-preview__floor-wrap">
        <div className="room-preview__floor" style={floorStyle} />
      </div>
      <div className={`room-preview__light room-preview__light--${light}`} />
      <svg className="room-preview__furniture" viewBox="0 0 400 160" aria-hidden="true">
        {room.toLowerCase().includes('bed') ? (
          <g>
            <rect x="95" y="38" width="210" height="62" rx="6" fill={accent} />
            <rect x="80" y="88" width="240" height="44" rx="6" fill="#F3EEE6" />
            <rect x="80" y="122" width="240" height="18" rx="3" fill={accent} opacity=".85" />
            <rect x="105" y="74" width="70" height="22" rx="8" fill="#FFFFFF" />
            <rect x="225" y="74" width="70" height="22" rx="8" fill="#FFFFFF" />
            <rect x="28" y="96" width="40" height="44" rx="3" fill={accent} opacity=".7" />
            <rect x="332" y="96" width="40" height="44" rx="3" fill={accent} opacity=".7" />
            <circle cx="48" cy="82" r="10" fill="#F4E7C9" />
          </g>
        ) : room.toLowerCase().includes('kitchen') ? (
          <g>
            <rect x="20" y="20" width="360" height="42" rx="2" fill={accent} opacity=".85" />
            <rect x="20" y="92" width="360" height="54" rx="2" fill={accent} />
            <rect x="16" y="86" width="368" height="8" fill="#E9E4DA" />
            {[60, 140, 220, 300].map((x) => (
              <rect key={x} x={x} y="104" width="40" height="2" fill="#E9E4DA" />
            ))}
            <rect x="160" y="62" width="80" height="24" fill="#3B3835" opacity=".25" />
          </g>
        ) : room.toLowerCase().includes('dining') ? (
          <g>
            <ellipse cx="200" cy="96" rx="110" ry="14" fill={accent} />
            <rect x="196" y="100" width="8" height="40" fill={accent} />
            {[110, 160, 240, 290].map((x) => (
              <g key={x}>
                <rect x={x - 14} y="80" width="28" height="36" rx="4" fill="#E8DCC8" />
                <rect x={x - 14} y="112" width="4" height="28" fill={accent} />
                <rect x={x + 10} y="112" width="4" height="28" fill={accent} />
              </g>
            ))}
            <line x1="200" y1="0" x2="200" y2="40" stroke="#3B3835" strokeWidth="1.5" />
            <path d="M180 40h40l-8 14h-24z" fill="#C9A15F" />
          </g>
        ) : room.toLowerCase().includes('bath') ? (
          <g>
            <rect x="40" y="70" width="190" height="66" rx="30" fill="#FBFAF7" stroke="#D8D2C4" />
            <rect x="270" y="78" width="96" height="40" rx="3" fill={accent} />
            <rect x="290" y="20" width="56" height="52" rx="26" fill="#DDE3E4" stroke="#C9C2B4" />
          </g>
        ) : room.toLowerCase().includes('office') ? (
          <g>
            <rect x="90" y="78" width="220" height="10" fill={accent} />
            <rect x="100" y="88" width="8" height="52" fill={accent} />
            <rect x="292" y="88" width="8" height="52" fill={accent} />
            <rect x="170" y="44" width="70" height="40" rx="3" fill="#3B3835" />
            <rect x="180" y="96" width="44" height="44" rx="10" fill="#6D6B67" />
            <rect x="20" y="10" width="50" height="130" fill={accent} opacity=".6" />
          </g>
        ) : room.toLowerCase().includes('balcony') ? (
          <g>
            <rect x="0" y="70" width="400" height="4" fill="#3B3835" opacity=".6" />
            {Array.from({ length: 20 }, (_, i) => (
              <rect key={i} x={i * 20 + 8} y="74" width="2" height="66" fill="#3B3835" opacity=".45" />
            ))}
            <circle cx="70" cy="70" r="34" fill="#6B7351" />
            <rect x="56" y="100" width="28" height="40" fill="#B06A48" />
            <rect x="180" y="96" width="110" height="30" rx="8" fill="#D8C7A8" />
            <rect x="186" y="126" width="6" height="14" fill={accent} />
            <rect x="278" y="126" width="6" height="14" fill={accent} />
          </g>
        ) : (
          <g>
            <rect x="70" y="66" width="260" height="56" rx="14" fill="#E9DFCF" />
            <rect x="60" y="86" width="34" height="46" rx="12" fill="#E1D5C2" />
            <rect x="306" y="86" width="34" height="46" rx="12" fill="#E1D5C2" />
            <rect x="96" y="96" width="208" height="30" rx="8" fill="#F1E9DC" />
            <rect x="110" y="72" width="44" height="30" rx="8" fill={accent} opacity=".75" />
            <rect x="246" y="72" width="44" height="30" rx="8" fill="#8A9479" opacity=".8" />
            <rect x="84" y="132" width="6" height="10" fill={accent} />
            <rect x="310" y="132" width="6" height="10" fill={accent} />
            <ellipse cx="200" cy="150" rx="70" ry="7" fill={accent} opacity=".9" />
            <rect x="356" y="30" width="3" height="112" fill="#3B3835" />
            <path d="M338 30h40l-6 16h-28z" fill="#F4E7C9" />
          </g>
        )}
      </svg>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
