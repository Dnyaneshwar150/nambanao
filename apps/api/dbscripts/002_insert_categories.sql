-- Seeds the fixed category list. Re-running skips names that already exist.
INSERT INTO categories (category_name) VALUES
  ('Real Estate'),
  ('Hotels & Accommodation'),
  ('Restaurants & Cafes'),
  ('Healthcare & Clinics'),
  ('Education & Coaching'),
  ('Gyms & Fitness'),
  ('Salons & Beauty'),
  ('Retail & Shopping'),
  ('Events & Venues'),
  ('Wellness & Yoga'),
  ('Home Services'),
  ('Arts, Music & Hobby Classes'),
  ('Wedding & Party Services'),
  ('Childcare & Daycare'),
  ('Sports & Activities')
ON CONFLICT (category_name) DO NOTHING;
