# Resend setup

This project uses Resend to send website enquiry notifications. The contact form and Supabase persistence remain unchanged.

## Addresses

- Sender: `Teenkanya Travel & Trek <website@3kanyatraveltrek.com.np>`
- Team inbox: `enquiries@3kanyatraveltrek.com.np`
- Reply-To: the visitor's email address, when supplied in the enquiry form.

The sender must use the domain verified for sending in Resend. The team inbox must exist in Resend Inboxes or be another mailbox/forwarding destination that can receive mail.

## Vercel environment variables

Add the following in the Vercel project under **Settings → Environment Variables**. Apply them to Production, Preview and Development as appropriate.

| Variable | Value |
| --- | --- |
| `RESEND_API_KEY` | A Resend API key with Sending access for the verified domain |
| `RESEND_FROM_EMAIL` | `Teenkanya Travel & Trek <website@3kanyatraveltrek.com.np>` |
| `ENQUIRY_NOTIFICATION_TO` | `enquiries@3kanyatraveltrek.com.np` |

Keep the API key server-only. Do not use a `NEXT_PUBLIC_*` prefix and never commit it to Git.

Redeploy after changing environment variables.

## Receiving mail and DNS

Resend's Inbox is a mailbox-style interface that can send and receive email. For an Inbox on a custom domain, follow the exact DNS instructions shown in Resend.

**Important:** enabling Resend receiving on the root domain and changing its MX record routes incoming mail for that domain to Resend. If another provider already handles mail for the root domain, do not replace its MX records without planning the migration. Use a dedicated subdomain or Resend's forwarding option where appropriate.

Resend Inbox is separate from the transactional email API. This website integration uses the API to send the enquiry notification to the configured Inbox address.

## Verification

1. Confirm the domain is verified for sending in Resend.
2. Confirm the Inbox address is active and can receive a test message.
3. Add all three environment variables in Vercel.
4. Deploy the branch after its GitHub checks pass and the pull request is approved.
5. Submit a test enquiry from the live contact page.
6. Confirm that the enquiry is present in Supabase and the notification appears in Resend Inbox.
7. If the form reports a notification failure, check the Resend email logs and the Vercel function logs before retrying.

A successful API response confirms that Resend accepted the send request; check the Inbox and message status to verify delivery.
