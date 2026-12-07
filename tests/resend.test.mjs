import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { createResendNotifier } from '../lib/enquiries/resend.ts'

const enquiry = {
  submissionId: 'fb84a221-11f8-4bc1-b57e-0e37f45f4458',
  reference: 'TTT-270101-0123456789ABCDEF',
  fullName: 'Asha Rai <script>alert(1)</script>',
  email: 'asha@example.com',
  phone: '+977 9800000000',
  countryOfResidence: 'Nepal',
  preferredContactChannel: 'email',
  interest: 'trekking',
  message: 'I would like details about a trekking trip. <script>not markup</script>',
  travelStartDate: '2027-04-12',
  datesFlexible: true,
  travellerCount: 2,
  sourcePage: '/contact',
}

function createNotifier(overrides = {}) {
  return createResendNotifier({
    apiKey: 'test-resend-key',
    from: 'Teenkanya Travel & Trek <website@3kanyatraveltrek.com.np>',
    to: 'enquiries@3kanyatraveltrek.com.np',
    ...overrides,
  })
}

test('Resend sends the enquiry to the configured inbox and sets the visitor as Reply-To', async () => {
  let requestUrl
  let requestInit
  const notify = createNotifier({
    fetcher: async (url, init) => {
      requestUrl = url
      requestInit = init
      return new Response(JSON.stringify({ id: 'email-test-id' }), { status: 200 })
    },
  })

  const result = await notify(enquiry)
  const payload = JSON.parse(requestInit.body)

  assert.deepEqual(result, { success: true })
  assert.equal(requestUrl, 'https://api.resend.com/emails')
  assert.equal(requestInit.method, 'POST')
  assert.equal(requestInit.headers.Authorization, 'Bearer test-resend-key')
  assert.equal(requestInit.headers['Idempotency-Key'], `enquiry-${enquiry.submissionId}`)
  assert.equal(payload.from, 'Teenkanya Travel & Trek <website@3kanyatraveltrek.com.np>')
  assert.deepEqual(payload.to, ['enquiries@3kanyatraveltrek.com.np'])
  assert.equal(payload.reply_to, 'asha@example.com')
  assert.match(payload.subject, /trekking enquiry/iu)
  assert.match(payload.html, /Asha Rai &lt;script&gt;/u)
  assert.doesNotMatch(payload.html, /<script>/u)
  assert.match(payload.html, /Travel interest/u)
  assert.match(payload.html, /Source page/u)
  assert.doesNotMatch(payload.html, /Country of residence|Preferred contact|Travel date|Dates flexible|Travellers/u)
  assert.doesNotMatch(payload.text, /Country of residence|Preferred contact|Travel date|Dates flexible|Travellers/u)
  assert.match(payload.text, /I would like details about a trekking trip/u)
})

test('Resend omits Reply-To when the visitor did not provide an email address', async () => {
  let requestPayload
  const notify = createNotifier({
    fetcher: async (_url, init) => {
      requestPayload = JSON.parse(init.body)
      return new Response(JSON.stringify({ id: 'email-test-id' }), { status: 200 })
    },
  })

  await notify({ ...enquiry, email: null })
  assert.equal(requestPayload.reply_to, undefined)
})

test('missing configuration fails closed without making a request', async () => {
  let requestCount = 0
  const notify = createNotifier({
    apiKey: undefined,
    fetcher: async () => {
      requestCount += 1
      return new Response(JSON.stringify({ id: 'unexpected' }), { status: 200 })
    },
  })

  assert.deepEqual(await notify(enquiry), { success: false, reason: 'configuration' })
  assert.equal(requestCount, 0)
})

test('provider rejection does not report success or expose provider response text', async () => {
  const secret = 'synthetic-resend-secret'
  const notify = createNotifier({
    apiKey: secret,
    fetcher: async () => new Response(JSON.stringify({
      message: `Invalid API key: ${secret}`,
    }), { status: 401 }),
  })

  const result = await notify(enquiry)
  assert.deepEqual(result, { success: false, reason: 'rejected' })
  assert.equal(JSON.stringify(result).includes(secret), false)
})

test('malformed JSON and unsuccessful HTTP responses are rejected', async () => {
  const malformed = createNotifier({
    fetcher: async () => new Response('not-json', { status: 200 }),
  })
  const unsuccessful = createNotifier({
    fetcher: async () => new Response(JSON.stringify({ id: 'not-accepted' }), { status: 503 }),
  })

  assert.deepEqual(await malformed(enquiry), { success: false, reason: 'rejected' })
  assert.deepEqual(await unsuccessful(enquiry), { success: false, reason: 'rejected' })
})

test('network failures return a generic unavailable result', async () => {
  const notify = createNotifier({
    fetcher: async () => {
      throw new TypeError('synthetic transport failure')
    },
  })

  assert.deepEqual(await notify(enquiry), { success: false, reason: 'unavailable' })
})

test('the client contact form does not reference server credentials or the Resend endpoint', async () => {
  const source = await readFile(new URL('../components/contact-form.tsx', import.meta.url), 'utf8')

  assert.doesNotMatch(source, /RESEND_API_KEY|api\.resend\.com|process\.env/u)
})
