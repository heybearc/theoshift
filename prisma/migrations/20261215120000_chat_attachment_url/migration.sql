-- A chat message can carry one GIF link. Older messages leave this empty.
ALTER TABLE "event_chat_messages"
ADD COLUMN IF NOT EXISTS "attachment_url" TEXT;
