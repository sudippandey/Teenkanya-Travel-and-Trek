-- The contact form intentionally makes the message optional.
-- Keep the database constraint aligned with server validation: an empty
-- message is allowed, while non-empty messages remain capped at 4,000 chars.
alter table public.enquiries
  drop constraint if exists enquiries_message_check;

alter table public.enquiries
  add constraint enquiries_message_check
  check (char_length(btrim(message)) <= 4000);
