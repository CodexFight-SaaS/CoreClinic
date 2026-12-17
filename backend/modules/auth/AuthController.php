<?php
declare(strict_types=1);

namespace Modules\Auth;

use Core\DomainError;
use Core\Request;
use Core\Response;

final class AuthController
{
    public function __construct(private readonly AuthService $service) {}

    public function register(Request $request): void
    {
        try {
            $branchId = $request->context['branch_id'];
            $result   = $this->service->register($branchId, $request->body);
            Response::json(['success' => true, 'data' => $result], 201);
        } catch (DomainError $e) {
            Response::error($e->getMessage(), 422);
        }
    }

    public function login(Request $request): void
    {
        try {
            $branchId = $request->context['branch_id'];
            $result   = $this->service->login($branchId, $request->body);
            Response::json(['success' => true, 'data' => $result], 200);
        } catch (DomainError $e) {
            Response::error($e->getMessage(), 401);
        }
    }

    public function createStaff(Request $request): void
    {
        try {
            $user = $this->service->createStaff($request->context['user'], $request->body);
            Response::json(['success' => true, 'data' => ['user' => $user]], 201);
        } catch (DomainError $e) {
            Response::error($e->getMessage(), $e->getCode() ?: 422);
        }
    }

    public function logout(Request $request): void
    {
        $this->service->logout($request->context['user']);
        Response::json(['success' => true, 'message' => 'Sesión cerrada y token revocado correctamente.']);
    }
}