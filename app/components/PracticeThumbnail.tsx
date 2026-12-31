'use client'

import { useState } from 'react'

export default function PracticeThumbnail({ photo }: { photo?: string }) {
  const [failedPhoto, setFailedPhoto] = useState<string>()
  if (!photo || photo === failedPhoto || !/^places\/[^/]+\/photos\/[^/]+$/.test(photo)) return null
  return (
    <picture className="practice-thumbnail">
      <source media="(max-width: 600px)" srcSet={`/api/photo?photoName=${encodeURIComponent(photo)}`} />
      <img src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="
        alt="" width={56} height={56} loading="lazy" onError={() => setFailedPhoto(photo)} />
    </picture>
  )
}
