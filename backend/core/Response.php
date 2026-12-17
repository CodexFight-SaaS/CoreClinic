<?php
declare(strict_types=1);

namespace Core;

final class Response
{
    public static function json(array $payload, int $statusCode = 200): never
    {
        http_response_code($statusCode);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    public static function error(string $message, int $statusCode = 400, array $details = []): never
    {
        $response = [
            'success' => false,
            'error'   => [
                'message' => $message,
                'code'    => $statusCode,
            ]
        ];
        if (!empty($details)) {
            $response['error']['details'] = $details;
        }
        self::json($response, $statusCode);
    }
}