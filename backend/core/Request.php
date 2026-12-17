<?php
declare(strict_types=1);

namespace Core;

final class Request
{
    public readonly string $method;
    public readonly string $path;
    public readonly array $headers;
    public readonly array $body;
    public array $context = []; // Almacena user_id, branch_id, jti tras pasar middlewares

    public function __construct()
    {
        $this->method  = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
        $uri           = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
        $scriptDir     = dirname($_SERVER['SCRIPT_NAME']);
        $cleanPath     = ($scriptDir !== '/' && str_starts_with($uri, $scriptDir))
            ? substr($uri, strlen($scriptDir))
            : $uri;
        $this->path    = '/' . trim($cleanPath, '/');
        $this->headers = $this->parseHeaders();
        $this->body    = $this->parseBody();
    }

    private function parseHeaders(): array
    {
        $headers = [];
        foreach ($_SERVER as $key => $value) {
            if (str_starts_with($key, 'HTTP_')) {
                $name = str_replace('_', '-', strtolower(substr($key, 5)));
                $headers[$name] = $value;
            }
        }
        if (isset($_SERVER['CONTENT_TYPE'])) {
            $headers['content-type'] = $_SERVER['CONTENT_TYPE'];
        }
        return $headers;
    }

    private function parseBody(): array
    {
        $raw = file_get_contents('php://input');
        if (empty($raw)) {
            return [];
        }
        $decoded = json_decode($raw, true);
        return is_array($decoded) ? $decoded : [];
    }

    public function header(string $key, ?string $default = null): ?string
    {
        return $this->headers[strtolower($key)] ?? $default;
    }
}