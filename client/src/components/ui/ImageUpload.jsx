import { useRef, useState } from 'react';

/**
 * Image uploader: either pick a file (converted to a data URL, works without
 * Cloudinary) or paste an image URL. Value shape matches the server's
 * { url, public_id } convention.
 */
export default function ImageUpload({ label, value, onChange }) {
  const current = typeof value === 'string' ? value : value?.url || '';
  const [preview, setPreview] = useState(current);
  const fileRef = useRef();

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      setPreview(dataUrl);
      onChange({ url: dataUrl, public_id: '' });
    };
    reader.readAsDataURL(file);
  };

  const handleUrl = (e) => {
    const url = e.target.value;
    setPreview(url);
    onChange({ url, public_id: '' });
  };

  const inputId = `img-${label.replace(/\s+/g, '-').toLowerCase()}`;

  return (
    <div>
      {label && <label className="label">{label}</label>}
      {preview && <img src={preview} alt={label || 'preview'} className="mb-2 h-28 w-full rounded-lg object-cover" />}
      <div className="flex gap-2">
        <input ref={fileRef} type="file" accept="image/*" className="hidden" id={inputId} onChange={handleFile} />
        <label htmlFor={inputId} className="btn-secondary cursor-pointer whitespace-nowrap">
          Upload image
        </label>
        <input
          type="text"
          placeholder="…or paste an image URL"
          className="input flex-1"
          value={current}
          onChange={handleUrl}
        />
      </div>
    </div>
  );
}
