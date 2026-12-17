<?php
declare(strict_types=1);

// Crea la primera sede y su administrador.
// Uso: php backend/bin/crear-admin.php
// Pide los datos en la terminal para que la contraseña no quede en el código ni en el SQL.

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require __DIR__ . '/../core/Database.php';

use Core\Database;

function ask(string $label, bool $hidden = false): string
{
    $hide = $hidden && stream_isatty(STDIN);
    fwrite(STDOUT, "$label: ");
    if ($hide) {
        shell_exec('stty -echo < /dev/tty');
    }
    try {
        $line = fgets(STDIN);
    } finally {
        if ($hide) {
            shell_exec('stty echo < /dev/tty');
            fwrite(STDOUT, PHP_EOL);
        }
    }
    return rtrim((string) $line, "\r\n");
}

function fail(string $message): never
{
    fwrite(STDERR, PHP_EOL . "Error: $message" . PHP_EOL);
    exit(1);
}

$configFile = __DIR__ . '/../config/env.php';
if (!is_file($configFile)) {
    fail('falta config/env.php. Copia env.example.php y completa tus datos.');
}

try {
    $pdo = Database::getConnection((require $configFile)['db']);

    if ($pdo->query("SELECT 1 FROM users WHERE role = 'admin' LIMIT 1")->fetch()) {
        fail('ya existe un administrador. Crea más usuarios con POST /api/v1/usuarios.');
    }

    $branchName = trim(ask('Nombre de la sede'));
    $firstName  = trim(ask('Nombre del administrador'));
    $lastName   = trim(ask('Apellidos'));
    $email      = strtolower(trim(ask('Correo')));
    $password   = ask('Contraseña (mínimo 12 caracteres)', true);

    if ($branchName === '' || $firstName === '' || $lastName === '') {
        fail('la sede, el nombre y los apellidos son obligatorios.');
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        fail('correo inválido.');
    }
    if (strlen($password) < 12) {
        fail('la contraseña debe tener al menos 12 caracteres.');
    }
    if (!hash_equals($password, ask('Repite la contraseña', true))) {
        fail('las contraseñas no coinciden.');
    }

    $branchId = Database::uuidV4();
    $pdo->beginTransaction();
    $pdo->prepare('INSERT INTO branches (id, name) VALUES (?, ?)')->execute([$branchId, $branchName]);
    $pdo->prepare(
        "INSERT INTO users (id, branch_id, email, password_hash, first_name, last_name, role)
         VALUES (?, ?, ?, ?, ?, ?, 'admin')"
    )->execute([Database::uuidV4(), $branchId, $email, password_hash($password, PASSWORD_BCRYPT), $firstName, $lastName]);
    $pdo->commit();
} catch (RuntimeException $e) { // Incluye PDOException; al salir, MySQL descarta la transacción
    fail($e->getMessage());
}

echo PHP_EOL, "Administrador creado: $email", PHP_EOL, "ID de la sede (encabezado X-Branch-ID): $branchId", PHP_EOL;
