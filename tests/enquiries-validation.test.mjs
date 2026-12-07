import assert from 'node:assert/strict'
import { test } from 'node:test'
import { validateEnquiry } from '../lib/enquiries/validation.ts'

const validEmailEnquiry = {
  submissionId: '123e4567-e89b-42d3-a456-426614174000',
  fullName: '  Ana  Rai ',
  email: 'ANA@example.net',
  phone: '',
  interest: 'trekking',
  message: 'We would like to plan a trek in October.',
}

test('normalizes the simplified enquiry for storage', () => {
  const result = validateEnquiry(validEmailEnquiry)

  assert.equal(result.success, true)
  if (!result.success) return

  assert.equal(result.value.fullName, 'Ana Rai')
  assert.equal(result.value.email, 'ana@example.net')
  assert.equal(result.value.phone, null)
  assert.equal(result.value.preferredContactChannel, 'email')
  assert.equal(result.value.travelStartDate, null)
  assert.equal(result.value.datesFlexible, false)
  assert.equal(result.value.travellerCount, null)
})

test('accepts a phone-only enquiry and normalizes a Nepal mobile to E.164', () => {
  const result = validateEnquiry({
    ...validEmailEnquiry,
    email: '',
    phone: '985 124 8173',
    message: 'I am interested in the Everest Base Camp Trek.',
  })

  assert.equal(result.success, true)
  if (!result.success) return

  assert.equal(result.value.email, null)
  assert.equal(result.value.phone, '+9779851248173')
  assert.equal(result.value.preferredContactChannel, 'phone')
  assert.match(result.value.message, /Everest Base Camp Trek/u)
})

test('accepts Nepal numbers with the international country code', () => {
  const result = validateEnquiry({ ...validEmailEnquiry, phone: '+977 985 124 8173' })

  assert.equal(result.success, true)
  if (result.success) assert.equal(result.value.phone, '+9779851248173')
})

test('normalizes explicitly international numbers and 00 international prefixes', () => {
  const international = validateEnquiry({ ...validEmailEnquiry, phone: '+1 213 373 4253' })
  const dialPrefix = validateEnquiry({ ...validEmailEnquiry, phone: '0044 20 7946 0958' })

  assert.equal(international.success, true)
  if (international.success) assert.equal(international.value.phone, '+12133734253')

  assert.equal(dialPrefix.success, true)
  if (dialPrefix.success) assert.equal(dialPrefix.value.phone, '+442079460958')
})

test('allows an empty optional message', () => {
  const result = validateEnquiry({ ...validEmailEnquiry, message: '' })

  assert.equal(result.success, true)
  if (!result.success) return
  assert.equal(result.value.message, '')
})

test('requires at least one reply method', () => {
  const result = validateEnquiry({ ...validEmailEnquiry, email: '', phone: '' })

  assert.equal(result.success, false)
  if (result.success) return
  assert.match(result.fieldErrors.contact, /phone number or email address/u)
})

test('rejects malformed, impossible and invalid numbering-plan phone numbers', () => {
  for (const phone of [
    'call me maybe',
    '1234567',
    '+0123456789',
    '+1 23',
    '+999 123 456 789',
    '+1 111 111 1111',
  ]) {
    const result = validateEnquiry({ ...validEmailEnquiry, phone })
    assert.equal(result.success, false, `Expected ${phone} to be rejected`)
    if (!result.success) assert.match(result.fieldErrors.phone, /valid phone number/u)
  }
})

test('accepts Unicode names and common name punctuation', () => {
  for (const fullName of ['José O’Connor', 'राम बहादुर', 'Anne-Marie Smith']) {
    const result = validateEnquiry({ ...validEmailEnquiry, fullName })
    assert.equal(result.success, true, `Expected ${fullName} to be accepted`)
  }
})

test('rejects placeholder names without imposing a simplistic name format', () => {
  for (const fullName of ['Test User', 'Admin', 'Unknown', '12345']) {
    const result = validateEnquiry({ ...validEmailEnquiry, fullName })
    assert.equal(result.success, false, `Expected ${fullName} to be rejected`)
    if (!result.success) assert.ok(result.fieldErrors.fullName)
  }
})

test('validates contact details, required interest and message length', () => {
  const result = validateEnquiry({
    ...validEmailEnquiry,
    email: 'not-an-email',
    phone: 'call me maybe',
    interest: 'unknown',
    message: 'x'.repeat(3001),
  })

  assert.equal(result.success, false)
  if (result.success) return

  assert.match(result.fieldErrors.email, /valid email/u)
  assert.match(result.fieldErrors.phone, /valid phone number/u)
  assert.match(result.fieldErrors.interest, /what you are planning/u)
  assert.match(result.fieldErrors.message, /under 3,000 characters/u)
})
