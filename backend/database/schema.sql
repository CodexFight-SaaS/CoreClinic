-- CoreClinic: tablas de autenticación (MySQL 8 o MariaDB 10.5+)
-- Uso: mysql -u USUARIO -p NOMBRE_DE_LA_BASE < backend/database/schema.sql
-- La base debe existir y usar utf8mb4. Se puede ejecutar más de una vez sin borrar datos.

SET NAMES utf8mb4;

-- Establecimientos (cada sede es un tenant)
CREATE TABLE IF NOT EXISTS branches (
    id         CHAR(36)     CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
    name       VARCHAR(150) NOT NULL,
    status     ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
    created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Usuarios: el mismo correo puede existir en sedes distintas, pero no repetirse en una
CREATE TABLE IF NOT EXISTS users (
    id            CHAR(36)     CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
    branch_id     CHAR(36)     CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
    email         VARCHAR(254) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name    VARCHAR(100) NOT NULL,
    last_name     VARCHAR(100) NOT NULL,
    role          ENUM('admin', 'doctor', 'receptionist', 'nurse') NOT NULL DEFAULT 'receptionist',
    status        ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
    created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_branch_email (branch_id, email),
    CONSTRAINT fk_users_branch FOREIGN KEY (branch_id) REFERENCES branches (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tokens JWT anulados al cerrar sesión. Las filas vencidas se pueden borrar:
--   DELETE FROM revoked_tokens WHERE expires_at < NOW() - INTERVAL 1 DAY;
CREATE TABLE IF NOT EXISTS revoked_tokens (
    jti        CHAR(32) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
    user_id    CHAR(36) CHARACTER SET ascii COLLATE ascii_general_ci NOT NULL,
    expires_at DATETIME NOT NULL,
    revoked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (jti),
    KEY idx_revoked_tokens_expires (expires_at),
    CONSTRAINT fk_revoked_tokens_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
