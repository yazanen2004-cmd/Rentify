-- Performance indexes to eliminate full table scans on common queries

-- Properties
CREATE INDEX IF NOT EXISTS idx_properties_created_at ON properties (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_properties_status ON properties (status);

-- Reservations
CREATE INDEX IF NOT EXISTS idx_reservations_created_at ON reservations (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reservations_user_id ON reservations (user_id);
CREATE INDEX IF NOT EXISTS idx_reservations_property_id ON reservations (property_id);
CREATE INDEX IF NOT EXISTS idx_reservations_status ON reservations (status);

-- Transactions
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_reservation_id ON transactions (reservation_id);
CREATE INDEX IF NOT EXISTS idx_transactions_type_status ON transactions (type, status);

-- Messages
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON messages (sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_receiver_id ON messages (receiver_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_unread ON messages (sender_id, receiver_id) WHERE is_read = false;
