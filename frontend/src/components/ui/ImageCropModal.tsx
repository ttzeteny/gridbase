import { useCallback, useState } from 'react'
import Cropper, { type Area } from 'react-easy-crop'

interface ImageCropModalProps {
  imageSrc: string
  onCancel: () => void
  onCropped: (file: File) => void
  fileName?: string
}

async function getCroppedBlob(imageSrc: string, crop: Area): Promise<Blob> {
  const image = await createImage(imageSrc)
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas not supported')

  const outputWidth = 1280
  const outputHeight = Math.round(outputWidth * (9 / 16))
  canvas.width = outputWidth
  canvas.height = outputHeight

  ctx.drawImage(
    image,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    outputWidth,
    outputHeight,
  )

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Crop failed'))),
      'image/jpeg',
      0.92,
    )
  })
}

function createImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.addEventListener('load', () => resolve(img))
    img.addEventListener('error', reject)
    img.crossOrigin = 'anonymous'
    img.src = url
  })
}

export function ImageCropModal({
  imageSrc,
  onCancel,
  onCropped,
  fileName = 'league-cover.jpg',
}: ImageCropModalProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedArea, setCroppedArea] = useState<Area | null>(null)
  const [busy, setBusy] = useState(false)

  const onCropComplete = useCallback((_: Area, croppedAreaPixels: Area) => {
    setCroppedArea(croppedAreaPixels)
  }, [])

  async function handleConfirm() {
    if (!croppedArea) return
    setBusy(true)
    try {
      const blob = await getCroppedBlob(imageSrc, croppedArea)
      const file = new File([blob], fileName.replace(/\.\w+$/, '') + '.jpg', {
        type: 'image/jpeg',
      })
      onCropped(file)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/75" onClick={onCancel} aria-hidden />
      <div className="relative w-full max-w-lg rounded-sm border border-gb-border bg-gb-surface shadow-2xl">
        <div className="border-b border-gb-border px-5 py-4">
          <h3 className="font-display text-2xl font-semibold uppercase tracking-wide text-gb-text">
            Crop cover
          </h3>
          <p className="mt-1 text-sm text-gb-muted">Lock to 16:9 so cards stay consistent.</p>
        </div>
        <div className="relative h-64 w-full bg-gb-bg sm:h-80">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={16 / 9}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
          />
        </div>
        <div className="space-y-4 px-5 py-4">
          <label className="flex items-center gap-3 text-sm text-gb-muted">
            Zoom
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="flex-1"
            />
          </label>
          <div className="flex justify-end gap-3">
            <button type="button" className="btn-secondary" onClick={onCancel} disabled={busy}>
              Cancel
            </button>
            <button
              type="button"
              className="btn-primary disabled:opacity-50"
              onClick={handleConfirm}
              disabled={busy || !croppedArea}
            >
              {busy ? 'Saving...' : 'Use crop'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/** Opens a file picker, then returns a data URL for the crop modal. */
export function readImageFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
