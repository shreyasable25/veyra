import { cx } from '../../utils/helpers';

const GROUT = 'rgba(255,255,255,0.65)';

/** Builds a layered CSS background that reads as a material swatch. */
export function textureStyle(t = {}) {
  const { kind = 'plain', base = '#E8DFD0', accent = '#D9CCB7' } = t;
  const a = (alpha) => `${accent}${alpha}`;
  const layers = [];
  const grid = (size = 50) => [
    `linear-gradient(90deg, ${GROUT} 1.5px, transparent 1.5px) 0 0 / ${size}% ${size}%`,
    `linear-gradient(0deg, ${GROUT} 1.5px, transparent 1.5px) 0 0 / ${size}% ${size}%`,
  ];

  switch (kind) {
    case 'marble':
      layers.push(
        `linear-gradient(118deg, transparent 0 34%, ${a(t.bold ? 'aa' : '66')} 34.6%, transparent 36%)`,
        `linear-gradient(152deg, transparent 0 58%, ${a(t.bold ? '88' : '4d')} 58.4%, transparent 59.6%)`,
        `linear-gradient(72deg, transparent 0 18%, ${a('40')} 18.3%, transparent 19.4%)`,
        `linear-gradient(135deg, transparent 0 74%, ${a('33')} 74.3%, transparent 75.2%)`,
        `radial-gradient(ellipse at 28% 22%, ${a('30')}, transparent 60%)`,
        `radial-gradient(ellipse at 78% 72%, ${a('2a')}, transparent 55%)`,
      );
      break;
    case 'wood':
      if (t.planks) layers.push(`linear-gradient(0deg, rgba(40,25,15,0.28) 1.5px, transparent 1.5px) 0 0 / 100% 25%`, `linear-gradient(90deg, rgba(40,25,15,0.22) 1.5px, transparent 1.5px) 0 0 / 62% 50%`);
      layers.push(
        `repeating-linear-gradient(2deg, ${a('55')} 0 1px, transparent 1px 6px, ${a('33')} 6px 7px, transparent 7px 13px)`,
        `linear-gradient(90deg, ${base}, ${a('70')} 30%, ${base} 55%, ${a('55')} 80%, ${base})`,
      );
      break;
    case 'concrete':
    case 'stucco':
    case 'stone':
      layers.push(
        `radial-gradient(circle at 20% 30%, ${a('aa')} 0.8px, transparent 1.4px) 0 0 / 9px 11px`,
        `radial-gradient(circle at 70% 60%, rgba(255,255,255,0.35) 0.8px, transparent 1.4px) 0 0 / 13px 9px`,
        `radial-gradient(ellipse at 25% 30%, ${a('66')}, transparent 55%)`,
        `radial-gradient(ellipse at 75% 80%, ${a('55')}, transparent 50%)`,
      );
      if (kind === 'stucco') layers.unshift(`repeating-radial-gradient(circle at 30% 40%, transparent 0 6px, rgba(255,255,255,0.12) 7px 8px)`);
      break;
    case 'granite':
      layers.push(
        `radial-gradient(circle, ${accent} 0.9px, transparent 1.5px) 0 0 / 8px 10px`,
        `radial-gradient(circle, rgba(255,255,255,0.45) 0.7px, transparent 1.3px) 3px 4px / 11px 7px`,
        `radial-gradient(circle, ${a('99')} 1.4px, transparent 2px) 5px 2px / 17px 15px`,
      );
      break;
    case 'terrazzo':
      layers.push(
        `radial-gradient(circle, ${accent} 2.2px, transparent 2.8px) 0 0 / 34px 30px`,
        `radial-gradient(circle, #C47E5A 1.8px, transparent 2.4px) 12px 18px / 41px 37px`,
        `radial-gradient(circle, #6B7351 1.5px, transparent 2px) 22px 6px / 29px 44px`,
        `radial-gradient(circle, #ffffff 2px, transparent 2.6px) 6px 24px / 38px 33px`,
        `radial-gradient(circle, ${a('88')} 1px, transparent 1.5px) 0 0 / 9px 11px`,
      );
      break;
    case 'tile': {
      const s = t.size || 25;
      layers.push(
        `linear-gradient(90deg, ${GROUT} 2px, transparent 2px) 0 0 / ${s}px ${s}px`,
        `linear-gradient(0deg, ${GROUT} 2px, transparent 2px) 0 0 / ${s}px ${s}px`,
        `linear-gradient(135deg, rgba(255,255,255,0.25), transparent 50%) 0 0 / ${s}px ${s}px`,
      );
      break;
    }
    case 'subway':
      layers.push(
        `linear-gradient(0deg, ${a('ff')} 2px, transparent 2px) 0 0 / 100% 22px`,
        `linear-gradient(90deg, ${a('ff')} 2px, transparent 2px) 0 0 / 44px 44px`,
        `linear-gradient(180deg, rgba(255,255,255,0.4), transparent 60%) 0 0 / 44px 22px`,
      );
      break;
    case 'mosaic':
      layers.push(`radial-gradient(circle, ${base} 5.5px, ${accent} 6.2px, ${GROUT} 7.2px) 0 0 / 16px 16px`);
      break;
    case 'fluted':
      layers.push(`repeating-linear-gradient(90deg, rgba(255,255,255,0.18) 0 3px, transparent 3px 8px, rgba(0,0,0,0.2) 9px 11px, transparent 11px 12px)`);
      break;
    case 'brick':
      layers.push(
        `linear-gradient(0deg, #E8DFD0 2.5px, transparent 2.5px) 0 0 / 100% 18px`,
        `linear-gradient(90deg, #E8DFD0 2.5px, transparent 2.5px) 0 0 / 48px 36px`,
        `radial-gradient(ellipse at 30% 40%, ${a('cc')}, transparent 60%) 0 0 / 48px 18px`,
      );
      break;
    case 'ledge':
    case 'slate':
      layers.push(
        `repeating-linear-gradient(0deg, ${base} 0 9px, ${accent} 9px 12px, ${base} 12px 21px, ${a('bb')} 21px 23px, ${base} 23px 30px)`,
        `linear-gradient(90deg, rgba(0,0,0,0.15) 1px, transparent 1px) 0 0 / 37% 30px`,
      );
      break;
    case 'travertine':
      layers.push(
        `repeating-linear-gradient(0deg, transparent 0 7px, ${a('66')} 7px 8px, transparent 8px 19px, ${a('44')} 19px 21px)`,
        `radial-gradient(ellipse, ${a('aa')} 1px, transparent 2px) 0 0 / 14px 6px`,
      );
      break;
    case 'linen':
      layers.push(
        `repeating-linear-gradient(0deg, ${a('55')} 0 1px, transparent 1px 3px)`,
        `repeating-linear-gradient(90deg, ${a('44')} 0 1px, transparent 1px 4px)`,
      );
      break;
    case 'waves':
      layers.push(`repeating-radial-gradient(circle at 0 100%, ${base} 0 12px, ${accent} 14px, ${base} 17px)`);
      break;
    case 'boucle':
      layers.push(
        `radial-gradient(circle, rgba(255,255,255,0.9) 1.2px, transparent 1.8px) 0 0 / 6px 6px`,
        `radial-gradient(circle, ${accent} 1.4px, transparent 2px) 3px 3px / 6px 6px`,
      );
      break;
    case 'moulding':
      layers.push(
        `linear-gradient(${accent}, ${accent}) 12% 14% / 32% 2px no-repeat`,
        `linear-gradient(${accent}, ${accent}) 12% 86% / 32% 2px no-repeat`,
        `linear-gradient(${accent}, ${accent}) 12% 50% / 2px 72% no-repeat`,
        `linear-gradient(${accent}, ${accent}) 44% 50% / 2px 72% no-repeat`,
        `linear-gradient(${accent}, ${accent}) 88% 14% / 32% 2px no-repeat`,
        `linear-gradient(${accent}, ${accent}) 88% 86% / 32% 2px no-repeat`,
        `linear-gradient(${accent}, ${accent}) 56% 50% / 2px 72% no-repeat`,
        `linear-gradient(${accent}, ${accent}) 88% 50% / 2px 72% no-repeat`,
      );
      break;
    case 'limewash':
      layers.push(
        `radial-gradient(ellipse at 20% 30%, rgba(255,255,255,0.22), transparent 45%)`,
        `radial-gradient(ellipse at 70% 60%, ${a('cc')}, transparent 50%)`,
        `radial-gradient(ellipse at 40% 85%, rgba(255,255,255,0.15), transparent 40%)`,
      );
      break;
    case 'split':
      layers.push(`linear-gradient(180deg, ${base} 0 55%, ${accent} 55%)`);
      break;
    default:
      layers.push(`radial-gradient(ellipse at 30% 30%, rgba(255,255,255,0.25), transparent 60%)`, `radial-gradient(ellipse at 80% 80%, ${a('55')}, transparent 60%)`);
  }

  if (t.grout) layers.unshift(...grid(50));
  if (t.gloss || ['Glossy', 'Polished'].includes(t.finish)) layers.unshift('linear-gradient(135deg, rgba(255,255,255,0.4), transparent 45%)');
  return { background: [...layers, base].join(', ') };
}

export default function Texture({ texture, className, style, children, ratio }) {
  return (
    <div className={cx('texture', ratio && `ratio-${ratio}`, className)} style={{ ...textureStyle(texture), ...style }}>
      {children}
    </div>
  );
}
