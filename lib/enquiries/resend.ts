import type { EnquiryDeliverySnapshot } from './submission-workflow'

const resendEndpoint = 'https://api.resend.com/emails'

export type ResendFailureReason = 'configuration' | 'unavailable' | 'rejected'
export type ResendResult =
  | { success: true }
  | { success: false; reason: ResendFailureReason }

interface ResendNotifierOptions {
  apiKey: string | undefined
  from: string | undefined
  to: string | undefined
  fetcher?: typeof fetch
  timeoutMs?: number
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/gu, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }
    return entities[character]
  })
}

function getInterestLabel(interest: string) {
  return interest.replaceAll('_', ' ').replace(/\\b\\w/gu, (letter) => letter.toUpperCase())
}

function createEmailContent(enquiry: EnquiryDeliverySnapshot) {
  const rows = [
    ['Enquiry reference', enquiry.reference],
    ['Name', enquiry.fullName],
    ['Email', enquiry.email ?? 'Not provided'],
    ['Phone', enquiry.phone ?? 'Not provided'],
    ['Country of residence', enquiry.countryOfResidence ?? 'Not provided'],
    ['Preferred contact', enquiry.preferredContactChannel],
    ['Travel interest', getInterestLabel(enquiry.interest)],
    ['Travel date', enquiry.travelStartDate ?? 'Not provided'],
    ['Dates flexible', enquiry.datesFlexible ? 'Yes' : 'No'],
    ['Travellers', enquiry.travellerCount ? String(enquiry.travellerCount) : 'Not provided'],
    ['Source page', enquiry.sourcePage],
  ]

  const htmlRows = rows.map(([label, value]) =>
    `<tr><th align="left" style="padding:8px 12px;color:#64748b;font-weight:600;border-bottom:1px solid #e2e8f0;">${escapeHtml(label)}</th><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;">${escapeHtml(value)}</td></tr>`,
  ).join('')

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:32px 16px;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#172033;">
    <main style="max-width:640px;margin:0 auto;padding:28px;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;">
      <p style="margin:0 0 8px;color:#64748b;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;">Teenkanya Travel &amp; Trek</p>
      <h1 style="margin:0 0 8px;font-size:24px;">New website enquiry</h1>
      <p style="margin:0 0 24px;color:#64748b;">A visitor has submitted the Plan Your Trip form.</p>
      <table role="presentation" style="width:100%;border-collapse:collapse;font-size:14px;">${htmlRows}</table>
      <h2 style="margin:24px 0 8px;font-size:16px;">Customer message</h2>
      <p style="margin:0;padding:16px;background:#f8fafc;border-radius:8px;white-space:pre-wrap;line-height:1.6;">${escapeHtml(enquiry.message || 'No message provided.')}</p>
      <p style="margin:24px 0 0;color:#64748b;font-size:12px;">Reply to this email to respond to the customer when their email address is available.</p>
    </main>
  </body>
</html>`

  const text = [
    'New website enquiry — Teenkanya Travel & Trek',
    '',
    ...rows.map(([label, value]) => `${label}: ${value}`),
    '',
    'Customer message:',
    enquiry.message || 'No message provided.',
  ].join('\\n')

  return { html, text }
}

export function createResendNotifier({
  apiKey,
  from,
  to,
  fetcher = fetch,
  timeoutMs = 3_000,
}: ResendNotifierOptions) {
  return async (enquiry: EnquiryDeliverySnapshot): Promise<ResendResult> => {
    const configuredApiKey = apiKey?.trim()
    const configuredFrom = from?.trim()
    const configuredTo = to?.trim()

    if (!configuredApiKey || !configuredFrom || !configuredTo) {
      return { success: false, reason: 'configuration' }
    }

    const { html, text } = createEmailContent(enquiry)
    const payload: Record<string, unknown> = {
      from: configuredFrom,
      to: [configuredTo],
      subject: `New ${getInterestLabel(enquiry.interest)} enquiry — ${enquiry.reference}`,
      html,
      text,
    }

    if (enquiry.email) payload.reply_to = enquiry.email

    try {
      const response = await fetcher(resendEndpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${configuredApiKey}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': `enquiry-${enquiry.submissionId}`,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(timeoutMs),
      })

      let result: unknown
      try {
        result = await response.json()
      } catch {
        return { success: false, reason: 'rejected' }
      }

      if (response.ok && isRecord(result) && typeof result.id === 'string' && result.id.length > 0) {
        return { success: true }
      }

      return { success: false, reason: 'rejected' }
    } catch {
      return { success: false, reason: 'unavailable' }
    }
  }
}
