import { Heart } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { itemKey, cx } from '../../utils/helpers';

export default function SaveButton({ item, solid = true, withLabel = false, className }) {
  const { isFavorite, toggleFavorite } = useApp();
  const active = isFavorite(itemKey(item));
  const onClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(item);
  };
  if (withLabel) {
    return (
      <button type="button" className={cx('btn btn--outline', className)} onClick={onClick} aria-pressed={active}>
        <Heart style={active ? { fill: 'currentColor' } : undefined} />
        {active ? 'Saved' : 'Save'}
      </button>
    );
  }
  return (
    <button
      type="button"
      className={cx('icon-btn', solid && 'icon-btn--solid', active && 'is-active', className)}
      onClick={onClick}
      aria-label={active ? `Remove ${item.title} from favourites` : `Save ${item.title} to favourites`}
      aria-pressed={active}
    >
      <Heart />
    </button>
  );
}
