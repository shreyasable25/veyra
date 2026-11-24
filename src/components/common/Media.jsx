import Img from './Img';
import Texture from './Texture';
import { cx } from '../../utils/helpers';

/** Renders the right visual for any catalogue item: photo, CSS texture or colour. */
export default function Media({ item, ratio = '4x3', className, eager }) {
  if (!item) return null;
  if (item.type === 'paint') {
    return <div className={cx('texture', `ratio-${ratio}`, className)} style={{ background: item.hex }} aria-label={item.title} role="img" />;
  }
  if (item.type === 'palette') {
    return (
      <div className={cx('palette-strip', `ratio-${ratio}`, className)} role="img" aria-label={item.title}>
        {item.colors.map((c) => (
          <span key={c} style={{ background: c }} />
        ))}
      </div>
    );
  }
  if (item.texture && !item.image) return <Texture texture={{ ...item.texture, finish: item.finish }} ratio={ratio} className={className} />;
  return <Img src={item.image} alt={item.title} ratio={ratio} className={className} eager={eager} />;
}
