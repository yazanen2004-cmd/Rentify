CREATE TABLE IF NOT EXISTS cities (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  name_ar VARCHAR(100),
  hero_image TEXT,
  landmarks TEXT[] DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW()
);
