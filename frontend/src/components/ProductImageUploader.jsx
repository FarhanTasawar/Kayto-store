import { useRef, useState } from 'react'
import { Camera, ImagePlus, X, Link2, Loader2 } from 'lucide-react'
import * as api from '../services/api'

const MAX_IMAGES = 6

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function ProductImageUploader({ images, onChange }) {
  const galleryInputRef = useRef(null)
  const cameraInputRef = useRef(null)
  const [productUrl, setProductUrl] = useState('')
  const [fetchingPreview, setFetchingPreview] = useState(false)
  const [previewError, setPreviewError] = useState('')

  const addImages = async (fileList) => {
    const files = Array.from(fileList || []).slice(0, MAX_IMAGES - images.length)
    if (files.length === 0) return
    const dataUrls = await Promise.all(files.map(fileToDataUrl))
    onChange([...images, ...dataUrls])
  }

  const removeImage = (idx) => {
    onChange(images.filter((_, i) => i !== idx))
  }

  const handleFetchPreview = async () => {
    if (!productUrl.trim()) return
    setPreviewError('')
    setFetchingPreview(true)
    try {
      const res = await api.fetchLinkPreview(productUrl.trim())
      if (res.data?.image && images.length < MAX_IMAGES) {
        onChange([...images, res.data.image])
      }
    } catch (err) {
      setPreviewError(err.response?.data?.detail || 'Could not fetch a preview image from that URL')
    } finally {
      setFetchingPreview(false)
    }
  }

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium block">Product Images</label>

      {images.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {images.map((img, idx) => (
            <div key={idx} className="relative w-20 h-20 rounded-xl overflow-hidden border border-line">
              <img src={img} alt="" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeImage(idx)}
                className="absolute top-1 right-1 bg-ink/70 text-white rounded-full p-0.5 hover:bg-red-600"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {images.length < MAX_IMAGES && (
        <>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="btn-outline flex items-center gap-2 text-sm"
            >
              <Camera size={16} /> Take Photo
            </button>
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="btn-outline flex items-center gap-2 text-sm"
            >
              <ImagePlus size={16} /> Choose from Gallery
            </button>
          </div>

          {/* Direct camera capture */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              addImages(e.target.files)
              e.target.value = ''
            }}
          />
          {/* Local device gallery / file browser */}
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              addImages(e.target.files)
              e.target.value = ''
            }}
          />

          <div className="pt-2 border-t border-line">
            <label className="text-xs font-medium block mb-1.5 text-ink/60">Or paste a product URL to auto-fetch its image</label>
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Link2 size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/30" />
                <input
                  value={productUrl}
                  onChange={(e) => setProductUrl(e.target.value)}
                  placeholder="https://example.com/product/..."
                  className="w-full border border-line rounded-xl pl-9 pr-3 py-2.5 text-sm"
                />
              </div>
              <button
                type="button"
                onClick={handleFetchPreview}
                disabled={fetchingPreview || !productUrl.trim()}
                className="btn-outline text-sm px-4 disabled:opacity-50 flex items-center gap-1.5"
              >
                {fetchingPreview ? <Loader2 size={15} className="animate-spin" /> : null}
                {fetchingPreview ? 'Fetching...' : 'Fetch Preview'}
              </button>
            </div>
            {previewError && <p className="text-xs text-red-500 mt-1.5">{previewError}</p>}
          </div>
        </>
      )}
    </div>
  )
}
