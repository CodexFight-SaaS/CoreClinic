<?php
declare(strict_types=1);

namespace Core;

final class Router
{
    private array $routes = [];

    public function add(string $method, string $path, callable $handler, array $middlewares = []): void
    {
        $this->routes[] = [
            'method'      => strtoupper($method),
            'path'        => '/' . trim($path, '/'),
            'handler'     => $handler,
            'middlewares' => $middlewares,
        ];
    }

    public function post(string $path, callable $handler, array $middlewares = []): void
    {
        $this->add('POST', $path, $handler, $middlewares);
    }

    public function get(string $path, callable $handler, array $middlewares = []): void
    {
        $this->add('GET', $path, $handler, $middlewares);
    }

    public function dispatch(Request $request): void
    {
        foreach ($this->routes as $route) {
            if ($route['method'] === $request->method && $route['path'] === $request->path) {
                foreach ($route['middlewares'] as $middleware) {
                    $middleware($request);
                }
                ($route['handler'])($request);
                return;
            }
        }

        Response::error("Ruta no encontrada: {$request->method} {$request->path}", 404);
    }
}