<?php
declare(strict_types=1);

namespace Modules\Auth;

use Core\DomainError;
use Core\JwtHandler;

final class AuthService
{
    public function __construct(
        private readonly AuthRepository $repository,
        private readonly JwtHandler $jwt
    ) {}

    private const PUBLIC_ROLE = 'receptionist';
    private const ROLES = ['admin', 'doctor', 'receptionist', 'nurse'];

    /** Registro público: el rol es fijo y se ignora el que envíe el cliente. */
    public function register(string $branchId, array $input): array
    {
        $user = $this->createAccount($branchId, $input, self::PUBLIC_ROLE);

        $tokenData = $this->jwt->generate([
            'sub'       => $user['id'],
            'branch_id' => $user['branch_id'],
            'role'      => $user['role'],
        ]);

        return ['user' => $user, 'auth' => $tokenData];
    }

    /** Alta de personal con cualquier rol, solo para administradores de la sede. */
    public function createStaff(array $actor, array $input): array
    {
        if (($actor['role'] ?? '') !== 'admin') {
            throw new DomainError('Solo un administrador puede crear usuarios.', 403);
        }

        return $this->createAccount($actor['branch_id'], $input, $input['role'] ?? self::PUBLIC_ROLE);
    }

    private function createAccount(string $branchId, array $input, mixed $role): array
    {
        $email     = trim(strtolower($input['email'] ?? ''));
        $password  = $input['password'] ?? '';
        $firstName = trim($input['first_name'] ?? '');
        $lastName  = trim($input['last_name'] ?? '');

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new DomainError('Correo electrónico inválido.');
        }
        if (strlen($password) < 8) {
            throw new DomainError('La contraseña debe tener al menos 8 caracteres.');
        }
        if ($firstName === '' || $lastName === '') {
            throw new DomainError('Nombre y apellidos son obligatorios.');
        }
        if (!in_array($role, self::ROLES, true)) {
            throw new DomainError('Rol no permitido.');
        }

        if ($this->repository->findByEmailAndBranch($email, $branchId)) {
            throw new DomainError('El correo ya está registrado en este establecimiento.');
        }

        return $this->repository->createUser([
            'branch_id'     => $branchId,
            'email'         => $email,
            'password_hash' => password_hash($password, PASSWORD_BCRYPT),
            'first_name'    => $firstName,
            'last_name'     => $lastName,
            'role'          => $role,
        ]);
    }

    public function login(string $branchId, array $input): array
    {
        $email    = trim(strtolower($input['email'] ?? ''));
        $password = $input['password'] ?? '';

        $user = $this->repository->findByEmailAndBranch($email, $branchId);
        if (!$user || !password_verify($password, $user['password_hash'])) {
            throw new DomainError('Credenciales incorrectas.');
        }

        if ($user['status'] !== 'active') {
            throw new DomainError('La cuenta de usuario se encuentra inactiva.');
        }

        $tokenData = $this->jwt->generate([
            'sub'       => $user['id'],
            'branch_id' => $user['branch_id'],
            'role'      => $user['role'],
        ]);

        unset($user['password_hash'], $user['status']);

        return ['user' => $user, 'auth' => $tokenData];
    }

    public function logout(array $tokenPayload): void
    {
        $this->repository->revokeToken(
            $tokenPayload['jti'],
            $tokenPayload['sub'],
            (int) $tokenPayload['exp']
        );
    }
}