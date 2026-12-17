<?php
declare(strict_types=1);

use Core\Router;
use Modules\Auth\AuthController;
use Middlewares\TenantMiddleware;
use Middlewares\AuthMiddleware;

return function (
    Router $router,
    AuthController $controller,
    TenantMiddleware $tenantMiddleware,
    AuthMiddleware $authMiddleware
): void {
    // Rutas públicas (requieren identificar el establecimiento via X-Branch-ID)
    $router->post('/api/v1/registro', [$controller, 'register'], [$tenantMiddleware]);
    $router->post('/api/v1/login', [$controller, 'login'], [$tenantMiddleware]);

    // Alta de personal con rol (solo administradores)
    $router->post('/api/v1/usuarios', [$controller, 'createStaff'], [$authMiddleware]);

    // Ruta protegida para revocación explícita de JWT
    $router->post('/api/v1/logout', [$controller, 'logout'], [$authMiddleware]);
};