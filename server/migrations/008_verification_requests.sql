-- Verification requests table for ID verification workflow
CREATE TABLE IF NOT EXISTS verification_requests (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  id_type VARCHAR(50) NOT NULL,           -- 'national_id', 'passport', 'other'
  id_number VARCHAR(100) NOT NULL,
  document_url TEXT NOT NULL,             -- uploaded photo of ID/passport
  status VARCHAR(20) DEFAULT 'pending',   -- 'pending', 'approved', 'rejected'
  reject_reason TEXT,
  reviewed_by INTEGER REFERENCES users(id),
  reviewed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, status)                 -- one pending request per user
);

-- Index for quick admin lookups
CREATE INDEX IF NOT EXISTS idx_verification_status ON verification_requests(status);
CREATE INDEX IF NOT EXISTS idx_verification_user ON verification_requests(user_id);
