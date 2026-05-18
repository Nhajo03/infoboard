-- ============================================================
-- SCHEMA SQL — InfoBoard Pro
-- Amin'ny phpMyAdmin : sokafy SQL tab → paste → Go
-- ============================================================

DROP DATABASE IF EXISTS infoboard;
CREATE DATABASE infoboard CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE infoboard;

CREATE TABLE admins (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    username   VARCHAR(80)  NOT NULL UNIQUE,
    email      VARCHAR(150) NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE categories (
    id    INT AUTO_INCREMENT PRIMARY KEY,
    slug  VARCHAR(30) NOT NULL UNIQUE,
    label VARCHAR(50) NOT NULL,
    color VARCHAR(20) NOT NULL DEFAULT 'blue'
) ENGINE=InnoDB;

CREATE TABLE posts (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    title         VARCHAR(200) NOT NULL,
    body          TEXT,
    category_id   INT NOT NULL,
    display_order INT DEFAULT 0,
    expires_at    DATE,
    active        TINYINT(1) DEFAULT 1,
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE alerts (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    message    VARCHAR(300) NOT NULL,
    active     TINYINT(1) DEFAULT 1,
    expires_at DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---- DATA ----
-- Mot de passe : password
INSERT INTO admins (username, email, password) VALUES
('admin', 'admin@infoboard.local', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

INSERT INTO categories (slug, label, color) VALUES
('rh',     'RH',         'indigo'),
('actu',   'Actualité',  'teal'),
('urgent', 'Urgent',     'red'),
('event',  'Événement',  'amber');

INSERT INTO posts (title, body, category_id, display_order, expires_at) VALUES
('Bienvenue à l\'équipe !',        'Nous accueillons 3 nouveaux collaborateurs ce mois-ci.',          1, 1, DATE_ADD(CURDATE(), INTERVAL 30 DAY)),
('Réunion d\'équipe — Jeudi 15h',  'Point trimestriel obligatoire pour tous les managers.',            2, 2, DATE_ADD(CURDATE(), INTERVAL 7 DAY)),
('Rappel : Congés d\'été',         'Soumettez vos demandes avant le 30 mai via le portail RH.',       1, 3, DATE_ADD(CURDATE(), INTERVAL 20 DAY)),
('Certification ISO 9001 renouvelée','Félicitations ! Certification renouvelée pour 3 ans.',           2, 4, DATE_ADD(CURDATE(), INTERVAL 60 DAY));

INSERT INTO alerts (message, expires_at) VALUES
('Parking B fermé jusqu\'au 12 mai — Merci d\'utiliser le parking C', DATE_ADD(CURDATE(), INTERVAL 10 DAY));
