import './ImageUploader.css';
import { useState, useRef } from 'react';
import PropTypes from 'prop-types';
import { UploadCloud } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../../services/api';

export default function ImageUploader({ label = 'Cover Image Upload', value = '', onChange }) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const { data } = await adminApi.uploadImage(file);
      onChange?.(data.url);
      toast.success('Image uploaded!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="ev-uploader">
      {label && <span className="ev-uploader__label">{label}</span>}

      <div className="ev-uploader__dropzone">
        {value ? (
          <img src={value} alt="Preview" className="ev-uploader__thumb" />
        ) : (
          <UploadCloud size={26} className="ev-uploader__icon" />
        )}

        <div className="ev-uploader__actions">
          <button
            type="button"
            className="ev-uploader__link"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? 'Uploading...' : value ? 'Replace Image' : 'Upload Image'}
          </button>
          {value && (
            <button
              type="button"
              className="ev-uploader__remove"
              onClick={() => onChange?.('')}
            >
              Remove
            </button>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>

      <input
        type="text"
        className="ev-uploader__url"
        value={value || ''}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder="Or paste an image URL..."
      />
    </div>
  );
}

ImageUploader.propTypes = {
  label: PropTypes.string,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
};

