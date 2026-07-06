-- Default subscription plans
INSERT INTO plans (id, name, slug, price_monthly, credits_per_month, features) VALUES
  (gen_random_uuid(), 'Free', 'free', 0, 100, '["100 credits/month","GPT-4o Mini access","Basic chat","Community support"]'),
  (gen_random_uuid(), 'Starter', 'starter', 9, 1000, '["1,000 credits/month","All AI models","Image generation","Priority support"]'),
  (gen_random_uuid(), 'Pro', 'pro', 29, 5000, '["5,000 credits/month","All AI models","Image & video generation","SEO & marketing agents","API access"]'),
  (gen_random_uuid(), 'Enterprise', 'enterprise', 99, 999999, '["Unlimited credits","All features","Custom integrations","Dedicated support","SLA guarantee"]')
ON CONFLICT (slug) DO NOTHING;

-- Default system settings
INSERT INTO system_settings (key, value, description) VALUES
  ('maintenance_mode', 'false', 'Put platform in maintenance mode'),
  ('new_user_credits', '100', 'Credits given to new users on signup'),
  ('max_file_size_mb', '10', 'Maximum file upload size in MB')
ON CONFLICT (key) DO NOTHING;
