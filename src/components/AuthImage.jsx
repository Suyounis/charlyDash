import { useState, useEffect, useRef } from 'react'
import api from '../api/client'

/**
 * Fetches image with auth (Bearer token) so backend can allow owner to see pending product/vehicle images.
 * <img src="..."> does not send Authorization, so we fetch as blob and display.
 */
export default function AuthImage({ src, alt = '', className = '', ...props }) {
  const [blobUrl, setBlobUrl] = useState(null)
  const [error, setError] = useState(false)
  const blobUrlRef = useRef(null)

  useEffect(() => {
    if (!src || typeof src !== 'string') return
    setBlobUrl(null)
    setError(false)
    let cancelled = false
    const ac = new AbortController()
    const path = src.replace(/^\/api\/?/, '') || src
    api.get(path, { responseType: 'blob', signal: ac.signal })
      .then((res) => {
        if (cancelled) return
        const url = URL.createObjectURL(res.data)
        blobUrlRef.current = url
        setBlobUrl(url)
      })
      .catch((err) => {
        if (!cancelled && err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') setError(true)
      })

    return () => {
      cancelled = true
      ac.abort()
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current)
        blobUrlRef.current = null
      }
    }
  }, [src])

  if (error || !blobUrl) return null
  return <img src={blobUrl} alt={alt} className={className} {...props} />
}
