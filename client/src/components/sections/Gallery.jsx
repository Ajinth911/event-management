import './Gallery.css';
import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { X, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import { useScrollReveal } from '../../utils/format';

export default function Gallery({ content = {} }) {
  const [ref, visible] = useScrollReveal();
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const images = Array.isArray(content.images) ? content.images : [];

  useEffect(() => {
    if (lightboxIdx === null) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i + 1) % images.length);
      if (e.key === 'ArrowLeft') setLightboxIdx((i) => (i - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, images.length]);

  if (images.length === 0) return null;

  return (
    <section
      id="gallery"
      ref={ref}
      className={`section-wrapper ev-gallery reveal ${visible ? 'is-visible' : ''}`}
    >
      <div className="container">
        {content.overline && <span className="section-overline">{content.overline}</span>}
        <h2 className="section-title">{content.heading || 'Gallery Grid'}</h2>

        <div className="ev-gallery__grid">
          {images.map((item, idx) => {
            const url = typeof item === 'string' ? item : item.url;
            const caption = typeof item === 'string' ? `Event photo ${idx + 1}` : item.caption;
            return (
              <button
                key={idx}
                type="button"
                className="ev-gallery__tile"
                onClick={() => setLightboxIdx(idx)}
                aria-label={`View ${caption || `photo ${idx + 1}`} in lightbox`}
              >
                <img src={url} alt={caption || `Gallery image ${idx + 1}`} loading="lazy" />
                <span className="ev-gallery__overlay">
                  <ZoomIn size={20} />
                  {caption && <span>{caption}</span>}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {lightboxIdx !== null && (
        <div
          className="ev-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Image lightbox"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIdx(null);
          }}
        >
          <button
            type="button"
            className="ev-lightbox__close"
            onClick={() => setLightboxIdx(null)}
            aria-label="Close lightbox"
          >
            <X size={22} />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                className="ev-lightbox__nav ev-lightbox__nav--prev"
                onClick={() => setLightboxIdx((lightboxIdx - 1 + images.length) % images.length)}
                aria-label="Previous image"
              >
                <ChevronLeft size={26} />
              </button>
              <button
                type="button"
                className="ev-lightbox__nav ev-lightbox__nav--next"
                onClick={() => setLightboxIdx((lightboxIdx + 1) % images.length)}
                aria-label="Next image"
              >
                <ChevronRight size={26} />
              </button>
            </>
          )}

          <figure className="ev-lightbox__figure">
            <img
              src={
                typeof images[lightboxIdx] === 'string'
                  ? images[lightboxIdx]
                  : images[lightboxIdx].url
              }
              alt={
                typeof images[lightboxIdx] === 'string'
                  ? `Photo ${lightboxIdx + 1}`
                  : images[lightboxIdx].caption
              }
              className="ev-lightbox__img"
            />
            {typeof images[lightboxIdx] === 'object' && images[lightboxIdx].caption && (
              <figcaption className="ev-lightbox__caption">
                {images[lightboxIdx].caption} ({lightboxIdx + 1} / {images.length})
              </figcaption>
            )}
          </figure>
        </div>
      )}
    </section>
  );
}

Gallery.propTypes = {
  content: PropTypes.object,
};

