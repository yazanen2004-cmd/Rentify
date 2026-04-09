-- ================================================================
-- Migration 004: Add missing tables and columns for full site functionality
-- ================================================================

-- ── 1. Extend users table ─────────────────────────────────────────
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(20);
ALTER TABLE users ADD COLUMN IF NOT EXISTS bio TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT false;
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_host BOOLEAN DEFAULT false;

-- ── 2. Extend properties table ────────────────────────────────────
ALTER TABLE properties ADD COLUMN IF NOT EXISTS latitude DECIMAL(10, 7);
ALTER TABLE properties ADD COLUMN IF NOT EXISTS longitude DECIMAL(10, 7);
ALTER TABLE properties ADD COLUMN IF NOT EXISTS rent_type VARCHAR(20) DEFAULT 'daily';
ALTER TABLE properties ADD COLUMN IF NOT EXISTS bathrooms INTEGER DEFAULT 1;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS area_sqm DECIMAL(8, 2);

-- ── 3. Create property_images table ───────────────────────────────
CREATE TABLE IF NOT EXISTS property_images (
  id SERIAL PRIMARY KEY,
  property_id INTEGER NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_property_images_property_id ON property_images (property_id);

-- ── 4. Create reviews table ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  property_id INTEGER NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reservation_id INTEGER REFERENCES reservations(id) ON DELETE SET NULL,
  rating DECIMAL(2, 1) NOT NULL CHECK (rating >= 1 AND rating <= 5),
  cleanliness DECIMAL(2, 1) CHECK (cleanliness >= 1 AND cleanliness <= 5),
  accuracy DECIMAL(2, 1) CHECK (accuracy >= 1 AND accuracy <= 5),
  checkin DECIMAL(2, 1) CHECK (checkin >= 1 AND checkin <= 5),
  communication DECIMAL(2, 1) CHECK (communication >= 1 AND communication <= 5),
  location_rating DECIMAL(2, 1) CHECK (location_rating >= 1 AND location_rating <= 5),
  value DECIMAL(2, 1) CHECK (value >= 1 AND value <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reviews_property_id ON reviews (property_id);
CREATE INDEX IF NOT EXISTS idx_reviews_user_id ON reviews (user_id);

-- ── 5. Create favorites table ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS favorites (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  property_id INTEGER NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, property_id)
);

CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites (user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_property_id ON favorites (property_id);

-- ── 6. Create hosts table ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS hosts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  bio TEXT,
  bio_ar TEXT,
  response_rate INTEGER DEFAULT 100,
  response_time VARCHAR(50) DEFAULT 'Within an hour',
  response_time_ar VARCHAR(50) DEFAULT 'خلال ساعة',
  languages TEXT[] DEFAULT ARRAY['English', 'Arabic'],
  languages_ar TEXT[] DEFAULT ARRAY['الإنجليزية', 'العربية'],
  is_superhost BOOLEAN DEFAULT false,
  is_verified BOOLEAN DEFAULT false,
  years_hosting INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_hosts_user_id ON hosts (user_id);

-- ── 7. Create amenities table (many-to-many) ─────────────────────
CREATE TABLE IF NOT EXISTS amenities (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  name_ar VARCHAR(100),
  icon VARCHAR(50),
  UNIQUE(name)
);

CREATE TABLE IF NOT EXISTS property_amenities (
  property_id INTEGER NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  amenity_id INTEGER NOT NULL REFERENCES amenities(id) ON DELETE CASCADE,
  PRIMARY KEY (property_id, amenity_id)
);

-- Seed common amenities
INSERT INTO amenities (name, name_ar, icon) VALUES
  ('Wifi', 'واي فاي', 'wifi'),
  ('Kitchen', 'مطبخ', 'kitchen'),
  ('Air conditioning', 'تكييف هواء', 'ac_unit'),
  ('TV', 'تلفاز', 'tv'),
  ('Free parking on premises', 'موقف سيارات مجاني', 'local_parking'),
  ('Pool', 'مسبح', 'pool'),
  ('Washer', 'غسالة', 'local_laundry_service'),
  ('Dryer', 'مجفف', 'dry_cleaning'),
  ('Heating', 'تدفئة', 'heat'),
  ('Balcony', 'شرفة', 'balcony'),
  ('Elevator', 'مصعد', 'elevator'),
  ('Security cameras', 'كاميرات أمان', 'videocam'),
  ('Gym', 'صالة رياضية', 'fitness_center'),
  ('Garden', 'حديقة', 'yard')
ON CONFLICT (name) DO NOTHING;

-- ── 8. Create notifications table ─────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  title_ar VARCHAR(255),
  message TEXT,
  message_ar TEXT,
  is_read BOOLEAN DEFAULT false,
  link VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications (user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON notifications (user_id) WHERE is_read = false;
