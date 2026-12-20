'use client'

import { useState } from 'react'
import Image, { type ImageProps } from 'next/image'
import { cn } from '@/lib/utils'

/**
 * Drop-in replacement for next/image. If the file is missing or fails to load,
 * it shows a clean placeholder graphic instead of the browser's broken-image
 * icon and alt text. Use it with `fill`, inside a `relative` parent.
 */
export default function SafeImage({ alt, className, ...props }: ImageProps) {
  const [failedSrc, setFailedSrc] = useState<ImageProps['src'] | null>(null)

  if (failedSrc !== null && failedSrc === props.src) {
    return (
      <div
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        className={cn(
          'absolute inset-0 flex items-center justify-center bg-gradient-to-br from-muted to-secondary text-muted-foreground/40',
          className,
        )}
      >
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-1/3 max-h-24 w-1/3 max-w-24 min-h-6 min-w-6">
          <path d="M8 30h48a24 24 0 0 1-48 0Z" />
          <path d="M20 54h24" />
          <path d="M24 10c-3 3 3 5 0 9M32 8c-3 3 3 5 0 9M40 10c-3 3 3 5 0 9" />
        </svg>
      </div>
    )
  }

  return <Image {...props} alt={alt} className={className} onError={() => setFailedSrc(props.src)} />
}
