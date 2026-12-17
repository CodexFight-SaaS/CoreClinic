<?php
declare(strict_types=1);

namespace Modules\Auth;

use Core\Database;
use PDO;

final class AuthRepository
{
    public function __construct(private readonly PDO $pdo) {}

    public function findByEmailAndBranch(string $email, string $branchId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, branch_id, email, password_hash, first_name, last_name, role, status 
             FROM users 
             WHERE email = :email AND branch_id = :branch_id LIMIT 1'
        );
        $stmt->execute(['email' => $email, 'branch_id' => $branchId]);
        $user = $stmt->fetch();
        return $user ?: null;
    }

    public function createUser(array $data): array
    {
        $id = Database::uuidV4();
        $stmt = $this->pdo->prepare(
            'INSERT INTO users (id, branch_id, email, password_hash, first_name, last_name, role)
             VALUES (:id, :branch_id, :email, :password_hash, :first_name, :last_name, :role)'
        );
        $stmt->execute([
            'id'            => $id,
            'branch_id'     => $data['branch_id'],
            'email'         => $data['email'],
            'password_hash' => $data['password_hash'],
            'first_name'    => $data['first_name'],
            'last_name'     => $data['last_name'],
            'role'          => $data['role'],
        ]);

        return [
            'id'         => $id,
            'branch_id'  => $data['branch_id'],
            'email'      => $data['email'],
            'first_name' => $data['first_name'],
            'last_name'  => $data['last_name'],
            'role'       => $data['role'],
        ];
    }

    public function revokeToken(string $jti, string $userId, int $expTimestamp): void
    {
        $stmt = $this->pdo->prepare(
            'INSERT IGNORE INTO revoked_tokens (jti, user_id, expires_at) VALUES (:jti, :user_id, :expires_at)'
        );
        $stmt->execute([
            'jti'        => $jti,
            'user_id'    => $userId,
            'expires_at' => date('Y-m-d H:i:s', $expTimestamp),
        ]);
    }
}