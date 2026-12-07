'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Menu, X } from 'lucide-react'

type HeaderLink = { label: string; href: string }

export function MobileNavigation({ links }: { links: HeaderLink[] }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const header = document.querySelector('.site-header')
    const updateScrolled = () => header?.classList.toggle('is-scrolled', window.scrollY > 12)
    updateScrolled()
    window.addEventListener('scroll', updateScrolled, { passive: true })
    return () => window.removeEventListener('scroll', updateScrolled)
  }, [])

  useEffect(() => {
    if (!open) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [open])

  return (
    <>
      <button className="mobile-menu-button" type="button" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}>
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
      {open && <nav className="mobile-nav" id="mobile-nav" aria-label="Mobile navigation">
        {links.map((link) => <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}<ArrowUpRight aria-hidden="true" /></Link>)}
        <Link className="mobile-cta" href="/contact" onClick={() => setOpen(false)} data-track-event="contact_click" data-track-properties={JSON.stringify({ channel: 'enquiry', location: 'mobile_header' })}>Plan your trip <ArrowUpRight aria-hidden="true" /></Link>
      </nav>}
    </>
  )
}
