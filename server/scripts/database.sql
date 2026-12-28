-- Connected directly to rentify_db


CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'tenant',
    phone VARCHAR(50),
    bio TEXT,
    avatar_url TEXT,
    lang VARCHAR(10) DEFAULT 'en',
    dark_mode BOOLEAN DEFAULT false,
    is_banned BOOLEAN DEFAULT false,
    ban_reason TEXT,
    banned_at TIMESTAMP,
    is_verified BOOLEAN DEFAULT false,
    is_host BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE properties (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    property_type VARCHAR(50), 
    price_per_night DECIMAL(10, 2) NOT NULL,
    max_guests INT DEFAULT 1,
    bedrooms INT DEFAULT 1,
    location_city VARCHAR(100),
    status VARCHAR(50) DEFAULT 'Available', 
    owner_id INT REFERENCES users(id), 
    image_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE system_settings (
    id SERIAL PRIMARY KEY,
    platform_commission DECIMAL(5,2) DEFAULT 10.00,
    auto_approve_bookings BOOLEAN DEFAULT true,
    maintenance_mode BOOLEAN DEFAULT false,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE message_reports (
    id SERIAL PRIMARY KEY,
    reporter_id INT REFERENCES users(id),
    message_id INT REFERENCES messages(id),
    reason VARCHAR(50) NOT NULL,
    details TEXT,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (reporter_id, message_id)
);
