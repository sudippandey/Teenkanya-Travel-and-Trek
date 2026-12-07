'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

const AmbientSoundPlayer = dynamic(
  () => import('@/components/ambient-sound-player').then((module) => module.AmbientSoundPlayer),
  { ssr: false },
)

/**
 * The soundscape panel is currently an informational placeholder.
 * Load its UI and icons only after a visitor scrolls far enough to reveal it.
 */
export function AmbientSoundLoader() {
  const pathname = usePathname()
  const [shouldLoad, setShouldLoad] = useState(false)

  useEffect(() => {
    if (pathname === '/contact') {
      setShouldLoad(false)
      return
    }

    const updateVisibility = () => setShouldLoad(window.scrollY > 420)
    updateVisibility()
    window.addEventListener('scroll', updateVisibility, { passive: true })
    return () => window.removeEventListener('scroll', updateVisibility)
  }, [pathname])

  if (pathname === '/contact' || !shouldLoad) return null
  return <AmbientSoundPlayer />
}
