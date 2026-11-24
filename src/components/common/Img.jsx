import { useState } from 'react';
import { cx } from '../../utils/helpers';

/**
 * Image with fade-in and a warm, labelled fallback if the photo fails to load.
 */
export default function Img({ src, alt = '', className, ratio, style, eager = false, label }) {
  const [state, setState] = useState('loading');
  return (
    <div className={cx('img-frame', ratio && `ratio-${ratio}`, className)} style={style}>
      {state === 'error' || !src ? (
        <div
          className="img-fallback"
          style={{ background: 'linear-gradient(135deg, #e8dfd0 0%, #d9ccb7 55%, #c9b9a1 100%)' }}
          aria-label={alt}
          role="img"
        >
          {label || alt}
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className={state === 'loading' ? 'is-loading' : undefined}
          onLoad={() => setState('loaded')}
          onError={() => setState('error')}
        />
      )}
    </div>
  );
}
