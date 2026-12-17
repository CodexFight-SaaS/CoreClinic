<?php
declare(strict_types=1);

namespace Middlewares;

use Core\Request;
use Core\Response;
use PDO;

final class TenantMiddleware
{
    public function __construct(private readonly PDO $pdo) {}

    public function __invoke(Request $request): void
    {
        $branchId = $request->header('x-branch-id');
        if (empty($branchId)) {
            Response::error('Encabezado X-Branch-ID requerido para identificar el establecimiento.', 400);
        }

        $stmt = $this->pdo->prepare("SELECT id FROM branches WHERE id = :id AND status = 'active' LIMIT 1");
        $stmt->execute(['id' => $branchId]);

        if (!$stmt->fetch()) {
            Response::error('Establecimiento (branch_id) no válido o inactivo.', 403);
        }

        $request->context['branch_id'] = $branchId;
    }
}