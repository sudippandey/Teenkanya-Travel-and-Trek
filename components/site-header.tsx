import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { MobileNavigation } from '@/components/mobile-navigation'

const links = [
  { label: 'About', href: '/about' },
  { label: 'Destinations', href: '/destinations' },
  { label: 'Nepal tours', href: '/tours' },
  { label: 'Trekking', href: '/trekking' },
  { label: 'Services', href: '/services' },
  { label: 'Journal', href: '/blog' },
]

export function SiteHeader() {
  return (
    <>
      <div className="topline">
        <div className="container topline-inner">
          <span>Thoughtful journeys, rooted in Nepal</span>
          <Link href="tel:+9779851248173" data-track-event="contact_click" data-track-properties={JSON.stringify({ channel: 'phone', location: 'header' })}>Kathmandu · +977 985 124 8173</Link>
        </div>
      </div>
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand" href="/" aria-label="Teenkanya Travel & Trek home">
            <Image src="/teenkanya-logo.png" width={1613} height={924} alt="" priority className="brand-image" />
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {links.map((link) => <Link key={link.href} href={link.href}>{link.label}</Link>)}
          </nav>
          <Link className="header-cta" href="/contact" data-track-event="contact_click" data-track-properties={JSON.stringify({ channel: 'enquiry', location: 'header' })}>Plan your trip <ArrowUpRight aria-hidden="true" /></Link>
          <MobileNavigation links={links} />
        </div>
      </header>
    </>
  )
}
