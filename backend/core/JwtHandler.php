<?php
declare(strict_types=1);

namespace Core;

use RuntimeException;

final class JwtHandler
{
    public function __construct(
        private readonly string $secret,
        private readonly string $issuer,
        private readonly int $ttl
    ) {
        if (strlen($secret) < 32) {
            throw new RuntimeException('jwt.secret debe tener al menos 32 caracteres.');
        }
    }

    public function generate(array $claims): array
    {
        $now = time();
        $jti = bin2hex(random_bytes(16));
        $exp = $now + $this->ttl;

        $header = ['typ' => 'JWT', 'alg' => 'HS256'];
        $payload = array_merge($claims, [
            'iss' => $this->issuer,
            'iat' => $now,
            'exp' => $exp,
            'jti' => $jti,
        ]);

        $segments = [
            $this->base64UrlEncode(json_encode($header)),
            $this->base64UrlEncode(json_encode($payload)),
        ];

        $signature = hash_hmac('sha256', implode('.', $segments), $this->secret, true);
        $segments[] = $this->base64UrlEncode($signature);

        return [
            'token'      => implode('.', $segments),
            'expires_in' => $this->ttl,
            'jti'        => $jti,
        ];
    }

    public function verify(string $token): array
    {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            throw new RuntimeException('Formato de token inválido.');
        }

        [$headerB64, $payloadB64, $signatureB64] = $parts;
        $expectedSig = $this->base64UrlEncode(
            hash_hmac('sha256', "$headerB64.$payloadB64", $this->secret, true)
        );

        if (!hash_equals($expectedSig, $signatureB64)) {
            throw new RuntimeException('Firma de token inválida.');
        }

        $payload = json_decode($this->base64UrlDecode($payloadB64), true);
        if (!is_array($payload)) {
            throw new RuntimeException('Payload corrupto.');
        }

        if (($payload['exp'] ?? 0) < time()) {
            throw new RuntimeException('El token ha expirado.');
        }

        return $payload;
    }

    private function base64UrlEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private function base64UrlDecode(string $data): string
    {
        $remainder = strlen($data) % 4;
        if ($remainder) {
            $data .= str_repeat('=', 4 - $remainder);
        }
        return base64_decode(strtr($data, '-_', '+/'));
    }
}