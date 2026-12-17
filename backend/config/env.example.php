<?php
declare(strict_types=1);

// Copia este archivo como env.php (ignorado por git) y completa los valores.
return [
    'db' => [
        'host'    => '127.0.0.1',
        'port'    => '3306',
        'name'    => 'clinica_saas',
        'user'    => '',
        'pass'    => '',
        'charset' => 'utf8mb4',
    ],
    'jwt' => [
        // Obligatorio, mínimo 32 caracteres. Genera uno con: openssl rand -base64 48
        'secret' => '',
        'issuer' => 'clinica-api-v1',
        'ttl'    => 3600 * 8, // 8 horas
    ]
];
