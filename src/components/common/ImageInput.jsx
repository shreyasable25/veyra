import { useRef, useState } from 'react';
import { ImageUp, Link2, X } from 'lucide-react';
import { uploadImage, MAX_UPLOAD_MB } from '../../services/uploads';
import { cx } from '../../utils/helpers';

/**
 * Upload an image (or paste a URL). Calls onChange with the final URL.
 * shape: 'wide' | 'square' | 'round'
 */
export default function ImageInput({ value, onChange, label = 'Image', shape = 'wide', allowUrl = true, maxSize = 1000, id = 'image-input', hint }) {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [urlMode, setUrlMode] = useState(false);
  const [url, setUrl] = useState('');
  const [broken, setBroken] = useState(false);

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      setBroken(false);
      onChange(await uploadImage(file, { maxSize }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const applyUrl = () => {
    if (!/^https?:\/\/\S+$/i.test(url.trim())) return setError('Enter a full image URL starting with https://');
    setBroken(false);
    onChange(url.trim());
    setUrl('');
    setUrlMode(false);
    setError('');
    return undefined;
  };

  return (
    <div className="field">
      {label && <label htmlFor={id}>{label}</label>}
      <div className={cx('image-input', `image-input--${shape}`)}>
        <div className="image-input__preview">
          {value && !broken ? <img src={value} alt="" onError={() => setBroken(true)} /> : <ImageUp aria-hidden="true" />}
          {busy && <span className="image-input__busy"><span className="spinner" /></span>}
        </div>
        <div className="image-input__actions">
          <input ref={fileRef} id={id} type="file" accept="image/jpeg,image/png,image/webp" onChange={onFile} hidden />
          <button type="button" className="btn btn--outline btn--sm" onClick={() => fileRef.current?.click()} disabled={busy}>
            <ImageUp /> {value ? 'Replace' : 'Upload'}
          </button>
          {allowUrl && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setUrlMode((m) => !m)}>
              <Link2 /> URL
            </button>
          )}
          {value && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => onChange('')}>
              <X /> Remove
            </button>
          )}
          <span className="xsmall soft">{hint || `JPG, PNG or WebP · up to ${MAX_UPLOAD_MB} MB`}</span>
        </div>
      </div>
      {urlMode && (
        <div className="row" style={{ flexWrap: 'nowrap', marginTop: 8 }}>
          <input className="input" placeholder="https://…" value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Image URL" onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), applyUrl())} />
          <button type="button" className="btn btn--outline btn--sm" onClick={applyUrl}>Use</button>
        </div>
      )}
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
