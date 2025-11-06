-- =====================================================
-- Barangay Information System - Complete Database Setup
-- =====================================================
-- This file creates a complete database for the Barangay Information System
-- Import this file directly into MySQL using:
--   mysql -u root -p < barangay_bis_complete.sql
--   OR
--   mysql -u root -p
--   source /path/to/barangay_bis_complete.sql
-- =====================================================

-- Drop database if exists (optional - comment out if you want to keep existing data)
DROP DATABASE IF EXISTS barangay_bis;

-- Create database
CREATE DATABASE barangay_bis CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Use the database
USE barangay_bis;

-- =====================================================
-- Core Authentication & Authorization Tables
-- =====================================================

-- Roles table
CREATE TABLE roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Users table
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_email (email),
  INDEX idx_role_id (role_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Residents Table
-- =====================================================

CREATE TABLE residents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  middle_name VARCHAR(100),
  dob DATE,
  gender ENUM('Male','Female','Other'),
  civil_status VARCHAR(50),
  place_of_birth VARCHAR(200),
  address VARCHAR(255),
  household_no VARCHAR(50),
  phone VARCHAR(50),
  email VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_household_no (household_no),
  INDEX idx_last_name (last_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Documents Table
-- =====================================================

CREATE TABLE documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  doc_type VARCHAR(100) NOT NULL,
  resident_name VARCHAR(200) NOT NULL,
  purpose VARCHAR(255),
  status VARCHAR(50) DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_doc_type (doc_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Households Table
-- =====================================================

CREATE TABLE households (
  id INT AUTO_INCREMENT PRIMARY KEY,
  household_no VARCHAR(50) NOT NULL UNIQUE,
  head_of_family VARCHAR(200) NOT NULL,
  members INT DEFAULT 0,
  socio_economic_classification VARCHAR(100),
  senior_citizens INT DEFAULT 0,
  pwds INT DEFAULT 0,
  solo_parents INT DEFAULT 0,
  indigents INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_household_no (household_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Incidents Table
-- =====================================================

CREATE TABLE incidents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  date DATE NOT NULL,
  type VARCHAR(100) NOT NULL,
  persons_involved TEXT,
  resolution_status VARCHAR(100),
  mediation_records TEXT,
  outcome TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_date (date),
  INDEX idx_type (type),
  INDEX idx_resolution_status (resolution_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Seed Initial Data
-- =====================================================

-- Insert default roles
INSERT INTO roles (name) VALUES 
  ('admin'),
  ('user')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- =====================================================
-- Optional: Create initial admin user
-- =====================================================
-- Uncomment and modify the email/password below to create an initial admin
-- Password is stored in plain text (as per your requirements)
-- 
-- INSERT INTO users (email, password, role_id)
-- SELECT 'admin@example.com', 'AdminPass123', r.id
-- FROM roles r WHERE r.name = 'admin'
-- ON DUPLICATE KEY UPDATE email = email;

-- =====================================================
-- Database Setup Complete
-- =====================================================
-- You can now:
-- 1. Register new users via the API (they will be created with 'user' role)
-- 2. Create admin users via the admin-only endpoint
-- 3. Start using all the tables for residents, documents, households, and incidents
-- =====================================================

