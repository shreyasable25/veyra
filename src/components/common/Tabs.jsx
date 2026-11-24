import { cx } from '../../utils/helpers';

export default function Tabs({ tabs, value, onChange, className }) {
  return (
    <div className={cx('tabs', className)} role="tablist">
      {tabs.map((t) => {
        const key = typeof t === 'string' ? t : t.value;
        const label = typeof t === 'string' ? t : t.label;
        return (
          <button key={key} type="button" role="tab" aria-selected={value === key} className={cx('tab', value === key && 'is-active')} onClick={() => onChange(key)}>
            {label}
          </button>
        );
      })}
    </div>
  );
}
