-- Schema for role-based access control (RBAC)
-- Database selection (must match DB_DATABASE env)
CREATE DATABASE IF NOT EXISTS barangay_bis;
USE barangay_bis;

-- 1) Roles table
CREATE TABLE IF NOT EXISTS roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2) Users table (basic example) - adjust fields to your needs
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3) Seed roles
INSERT INTO roles (name) VALUES ('admin'), ('user')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- 4) Optional: create an initial admin user (replace password hash)
-- To generate a bcrypt hash, use your backend or an external tool.
-- Example: password "admin123" (PLACEHOLDER ONLY - REPLACE BEFORE USING IN PROD)
-- INSERT INTO users (email, password, role_id)
-- SELECT 'admin@example.com', '$2a$10$REPLACE_WITH_REAL_BCRYPT_HASH', r.id
-- FROM roles r
-- WHERE r.name = 'admin'
-- ON DUPLICATE KEY UPDATE email = email;


