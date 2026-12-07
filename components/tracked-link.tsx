import Link from 'next/link'
import type { ComponentProps } from 'react'

type TrackedLinkProps = ComponentProps<typeof Link> & {
  eventName: string
  eventProperties?: Record<string, string>
}

export function TrackedLink({ eventName, eventProperties, ...props }: TrackedLinkProps) {
  return (
    <Link
      {...props}
      data-track-event={eventName}
      data-track-properties={JSON.stringify(eventProperties ?? {})}
    />
  )
}
