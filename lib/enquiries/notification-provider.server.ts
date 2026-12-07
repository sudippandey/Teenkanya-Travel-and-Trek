import 'server-only'

import { createResendNotifier } from './resend'

export const sendEnquiryNotification = createResendNotifier({
  apiKey: process.env.RESEND_API_KEY,
  from: process.env.RESEND_FROM_EMAIL,
  to: process.env.ENQUIRY_NOTIFICATION_TO,
})
