-- MySQL initialization script
-- Creates separate databases for each service

CREATE DATABASE IF NOT EXISTS identity_db;
CREATE DATABASE IF NOT EXISTS transaction_db;
CREATE DATABASE IF NOT EXISTS budget_db;

-- Grant permissions to the service user
GRANT ALL PRIVILEGES ON identity_db.* TO 'admin'@'%';
GRANT ALL PRIVILEGES ON transaction_db.* TO 'admin'@'%';
GRANT ALL PRIVILEGES ON budget_db.* TO 'admin'@'%';
FLUSH PRIVILEGES;
