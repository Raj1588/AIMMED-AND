-- First, delete duplicate subscriptions keeping only the most recent one per user
DELETE FROM subscriptions 
WHERE id NOT IN (
  SELECT DISTINCT ON (user_id) id
  FROM subscriptions
  ORDER BY user_id, updated_at DESC
);

-- Now add unique constraint on user_id
ALTER TABLE subscriptions ADD CONSTRAINT subscriptions_user_id_key UNIQUE (user_id);