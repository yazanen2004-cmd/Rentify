-- Seed Data for Rentify Database
-- Note: Make sure to run the `database.sql` to create tables before running this script.

-- 1. Insert Dummy Users
INSERT INTO users (name, email, password_hash, role) VALUES 
('System Admin', 'admin@rentify.com', 'hashed_pass_123', 'admin'),
('Sarah Smith', 'sarah@example.com', 'hashed_pass_123', 'owner'),
('Michael Jordan', 'michael@example.com', 'hashed_pass_123', 'owner');

-- 2. Insert Dummy Properties (Assuming the users above generated IDs 1, 2, 3 respectively)
INSERT INTO properties (title, description, property_type, price_per_night, max_guests, bedrooms, location_city, status, owner_id, image_url) VALUES 
('Ocean View Villa', 'A beautiful villa facing the ocean with stunning sunset views.', 'Villa', 450.00, 6, 3, 'Miami Beach, FL', 'Rented', 2, 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=150&q=80'),
('Urban Loft Studio', 'Modern studio located in the heart of downtown.', 'Studio', 150.00, 2, 1, 'Downtown, NY', 'Available', 3, 'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=150&q=80'),
('Skyline Penthouse', 'Luxury penthouse with a panoramic view of the skyline. Includes private elevator.', 'Apartment', 850.00, 4, 2, 'San Francisco, CA', 'Available', 2, 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=150&q=80'),
('Mountain Retreat Cabin', 'Cozy cabin for winter gateways, featuring a stone fireplace.', 'Villa', 320.00, 8, 4, 'Aspen, CO', 'Maintenance', 3, 'https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=150&q=80'),
('Desert Oasis Resort', 'Exclusive and relaxing resort home surrounded by dunes.', 'Villa', 500.00, 10, 5, 'Dubai, UAE', 'Available', 2, 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=150&q=80');

-- 3. Insert System Settings
INSERT INTO system_settings (platform_commission, auto_approve_bookings, maintenance_mode) VALUES 
(12.50, true, false);
