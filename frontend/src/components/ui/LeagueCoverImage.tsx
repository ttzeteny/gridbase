import { useEffect, useState } from 'react'
import { assetUrl } from '../../utils/apiBase'
import leagueCoverPlaceholder from '../../assets/placeholder.png'

interface LeagueCoverImageProps {
  imageUrl?: string | null
  alt?: string
  className?: string
}

export function LeagueCoverImage({
  imageUrl,
  alt = '',
  className = '',
}: LeagueCoverImageProps) {
  const resolvedUrl = assetUrl(imageUrl)
  const [src, setSrc] = useState(resolvedUrl ?? leagueCoverPlaceholder)

  useEffect(() => {
    setSrc(resolvedUrl ?? leagueCoverPlaceholder)
  }, [resolvedUrl])

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => {
        setSrc((current) =>
          current === leagueCoverPlaceholder ? current : leagueCoverPlaceholder,
        )
      }}
    />
  )
}
