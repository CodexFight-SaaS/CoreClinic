<?php
declare(strict_types=1);

namespace Middlewares;

use Core\JwtHandler;
use Core\Request;
use Core\Response;
use PDO;
use Throwable;

final class AuthMiddleware
{
    public function __construct(
        private readonly JwtHandler $jwt,
        private readonly PDO $pdo
    ) {}

    public function __invoke(Request $request): void
    {
        $authHeader = $request->header('authorization');
        if (!$authHeader || !str_starts_with($authHeader, 'Bearer ')) {
            Response::error('Token de autorización Bearer requerido.', 401);
        }

        $token = substr($authHeader, 7);

        try {
            $payload = $this->jwt->verify($token);
        } catch (Throwable $e) {
            Response::error($e->getMessage(), 401);
        }

        // Verificar revocación en base de datos
        $stmt = $this->pdo->prepare('SELECT 1 FROM revoked_tokens WHERE jti = :jti LIMIT 1');
        $stmt->execute(['jti' => $payload['jti'] ?? '']);
        if ($stmt->fetch()) {
            Response::error('El token ha sido revocado. Inicie sesión nuevamente.', 401);
        }

        // Validar coherencia entre el tenant del token y el header X-Branch-ID si está presente
        $headerBranch = $request->header('x-branch-id');
        if ($headerBranch && ($payload['branch_id'] ?? '') !== $headerBranch) {
            Response::error('El token no pertenece al establecimiento indicado.', 403);
        }

        $request->context['user'] = $payload;
        $request->context['branch_id'] = $payload['branch_id'];
    }
}