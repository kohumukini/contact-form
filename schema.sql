CREATE DATABASE IF NOT EXISTS contacts_db; 

USE contacts_db;

CREATE USER 'app_user'@'localhost' IDENTIFIED BY 'ADD_SECURE_PASSWORD'; 

GRANT SELECT, INSERT, UPDATE, DELETE ON contacts_db.* TO 'app_user'@'localhost';

FLUSH PRIVILEGES; 

CREATE TABLE contacts(
    id INT AUTO_INCREMENT PRIMARY KEY, 
    first_name VARCHAR(100) NOT NULL, 
    last_name VARCHAR(100) NOT NULL, 
    job_title VARCHAR(100), 
    company VARCHAR(100), 
    linkedin_url VARCHAR(255), 
    email VARCHAR(255), 
    met_at VARCHAR(20) NOT NULL, 
    other VARCHAR(255), 
    message TEXT, 
    mailing_list BOOLEAN, 
    email_format ENUM("Text", "HTML"), 
    timestamp DATETIME DEFAULT NOW()
);