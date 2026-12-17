<?php
declare(strict_types=1);

// Manejo global de excepciones no capturadas
set_exception_handler(function (Throwable $e): void {
    error_log((string) $e); // El detalle queda solo en el servidor
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'success' => false,
        'error'   => ['message' => 'Error interno del servidor', 'code' => 500]
    ]);
    exit;
});

// Autoloader nativo PSR-4
spl_autoload_register(function (string $class): void {
    $prefixes = [
        'Core\\'        => __DIR__ . '/../core/',
        'Middlewares\\' => __DIR__ . '/../middlewares/',
        'Modules\\Auth\\' => __DIR__ . '/../modules/auth/',
    ];

    foreach ($prefixes as $prefix => $baseDir) {
        if (str_starts_with($class, $prefix)) {
            $relativeClass = substr($class, strlen($prefix));
            $file = $baseDir . str_replace('\\', '/', $relativeClass) . '.php';
            if (file_exists($file)) {
                require $file;
                return;
            }
        }
    }
});

// Cabeceras CORS básicas para API REST
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Branch-ID');
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// Bootstrap de la aplicación
$config = require __DIR__ . '/../config/env.php';
$pdo    = Core\Database::getConnection($config['db']);
$jwt    = new Core\JwtHandler($config['jwt']['secret'], $config['jwt']['issuer'], $config['jwt']['ttl']);

$request = new Core\Request();
$router  = new Core\Router();

// Instanciar Middlewares
$tenantMiddleware = new Middlewares\TenantMiddleware($pdo);
$authMiddleware   = new Middlewares\AuthMiddleware($jwt, $pdo);

// Ensamblar Módulo Auth
$authRepo       = new Modules\Auth\AuthRepository($pdo);
$authService    = new Modules\Auth\AuthService($authRepo, $jwt);
$authController = new Modules\Auth\AuthController($authService);

$registerAuthRoutes = require __DIR__ . '/../modules/auth/routes.php';
$registerAuthRoutes($router, $authController, $tenantMiddleware, $authMiddleware);

// Despachar petición HTTP
$router->dispatch($request);