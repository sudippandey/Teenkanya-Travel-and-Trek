'use client'

import { useEffect } from 'react'
import { track } from '@vercel/analytics'

/** One delegated listener tracks ordinary server-rendered links across the site. */
export function LinkTracker() {
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return
      const link = event.target.closest<HTMLAnchorElement>('a[data-track-event]')
      const eventName = link?.dataset.trackEvent
      if (!link || !eventName) return

      let properties: Record<string, string> = {}
      try {
        const parsed: unknown = JSON.parse(link.dataset.trackProperties ?? '{}')
        if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
          properties = Object.fromEntries(
            Object.entries(parsed).filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
          )
        }
      } catch {
        // Ignore malformed optional analytics metadata rather than interrupt navigation.
      }

      track(eventName, properties)
    }

    document.addEventListener('click', handleClick, true)
    return () => document.removeEventListener('click', handleClick, true)
  }, [])

  return null
}
