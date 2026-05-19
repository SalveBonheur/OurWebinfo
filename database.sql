-- Lost & Found Smart Platform Database Setup
-- Create Database
CREATE DATABASE IF NOT EXISTS lost_found_db;
USE lost_found_db;

-- Create Items Table
CREATE TABLE IF NOT EXISTS items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    type ENUM('lost', 'found') NOT NULL,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    location VARCHAR(255) NOT NULL,
    contact VARCHAR(255) NOT NULL,
    image VARCHAR(500),
    status ENUM('lost', 'found', 'claimed') DEFAULT 'lost',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_type (type),
    INDEX idx_category (category),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at),
    FULLTEXT INDEX ft_search (name, description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample data (optional)
INSERT INTO items (type, name, category, description, location, contact, status) VALUES
('lost', 'iPhone 14 Pro Max', 'Electronics', 'Space black iPhone 14 Pro Max with AppleCare. Last seen at downtown mall.', 'Downtown Shopping Mall', 'john@email.com', 'lost'),
('found', 'Blue Backpack', 'Other', 'Blue hiking backpack found with camping gear inside. Contains personal items.', 'Central Park', 'park.security@email.com', 'found'),
('lost', 'Silver Wedding Ring', 'Jewelry', 'White gold wedding band with 3 small diamonds. Very sentimental value.', 'The Beach', '+1-555-0123', 'lost'),
('found', 'Brown Leather Wallet', 'Wallet', 'Genuine leather wallet with cards and cash inside. Found at bus station.', 'Central Bus Station', 'lost.found@station.com', 'found'),
('lost', 'AirPods Pro', 'Electronics', 'White AirPods Pro in black charging case. Missing since Tuesday morning.', 'Office Building Downtown', 'alice.smith@company.com', 'lost');

-- Create Indexes for better performance
CREATE INDEX idx_location ON items(location);
CREATE INDEX idx_contact ON items(contact);
CREATE INDEX idx_updated_at ON items(updated_at);
