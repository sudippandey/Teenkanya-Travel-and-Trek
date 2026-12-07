const temporarySiteUrl = 'https://3kanyatravel.vercel.app'

function getSiteUrl(value: string | undefined) {
  if (value?.trim()) {
    try {
      return new URL(value).origin
    } catch {
      // Fall through to the deployment-aware default for malformed values.
    }
  }

  // Vercel exposes the current deployment hostname at build time. This keeps
  // Preview canonical URLs, Open Graph URLs and sitemap entries on that
  // Preview deployment unless NEXT_PUBLIC_SITE_URL explicitly overrides it.
  const deploymentHost = process.env.VERCEL_URL
  if (deploymentHost && process.env.VERCEL_ENV === 'preview') {
    try {
      return new URL(`https://${deploymentHost}`).origin
    } catch {
      // Fall through to the stable fallback below.
    }
  }

  return temporarySiteUrl
}

export const siteUrl = getSiteUrl(process.env.NEXT_PUBLIC_SITE_URL)

export const business = {
  name: 'Teenkanya Travel & Trek Pvt. Ltd.',
  shortName: 'Teenkanya Travel & Trek',
  phone: '+977 985 124 8173',
  telephone: '+9779851248173',
  email: '3kanya2018@gmail.com',
  city: 'Kathmandu',
  country: 'NP',
  facebook: 'https://www.facebook.com/teenkanyatravel/',
  logo: '/teenkanya-logo.png',
} as const
