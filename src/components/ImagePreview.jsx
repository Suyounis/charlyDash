import { useState, useCallback, useMemo } from 'react'
import AuthImage from './AuthImage'
import styles from './ImagePreview.module.css'

/**
 * Reusable image gallery. Fetches each image with auth so pending product/vehicle images load for owner.
 */
export default function ImagePreview({ imageUrls = [], alt = '', className = '' }) {
  const urls = useMemo(() => (Array.isArray(imageUrls) && imageUrls.length > 0 ? imageUrls : []), [imageUrls])
  const [lightboxIndex, setLightboxIndex] = useState(null)

  const openLightbox = useCallback((index) => setLightboxIndex(index), [])
  const closeLightbox = useCallback(() => setLightboxIndex(null), [])
  const goPrev = useCallback(() => {
    setLightboxIndex((i) => (i <= 0 ? urls.length - 1 : i - 1))
  }, [urls.length])
  const goNext = useCallback(() => {
    setLightboxIndex((i) => (i >= urls.length - 1 ? 0 : i + 1))
  }, [urls.length])

  if (urls.length === 0) return null

  return (
    <div className={`${styles.wrap} ${className}`.trim()}>
      <div className={styles.main}>
        <AuthImage
          src={urls[0]}
          alt={alt}
          className={styles.mainImage}
          onClick={() => openLightbox(0)}
        />
      </div>
      {urls.length > 1 && (
        <div className={styles.thumbs}>
          {urls.map((url, i) => (
            <button
              key={i}
              type="button"
              className={styles.thumb}
              onClick={() => openLightbox(i)}
              aria-label={`Preview image ${i + 1}`}
            >
              <AuthImage src={url} alt="" />
            </button>
          ))}
        </div>
      )}

      {lightboxIndex !== null && (
        <div
          className={styles.lightbox}
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
          onClick={closeLightbox}
        >
          <button
            type="button"
            className={styles.lightboxClose}
            onClick={closeLightbox}
            aria-label="Close"
          >
            ×
          </button>
          {urls.length > 1 && (
            <>
              <button
                type="button"
                className={styles.lightboxPrev}
                onClick={(e) => { e.stopPropagation(); goPrev(); }}
                aria-label="Previous"
              >
                ‹
              </button>
              <button
                type="button"
                className={styles.lightboxNext}
                onClick={(e) => { e.stopPropagation(); goNext(); }}
                aria-label="Next"
              >
                ›
              </button>
            </>
          )}
          <div className={styles.lightboxInner} onClick={(e) => e.stopPropagation()}>
            <AuthImage src={urls[lightboxIndex]} alt="" />
            <span className={styles.counter}>
              {lightboxIndex + 1} / {urls.length}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
