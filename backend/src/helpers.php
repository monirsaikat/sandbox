<?php

declare(strict_types=1);

/**
 * Load a simple .env file into $_ENV/$_SERVER.
 */
function loadEnv(string $path): void
{
    if (!file_exists($path)) {
        return;
    }

    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        if (str_starts_with(trim($line), '#') || !str_contains($line, '=')) {
            continue;
        }
        [$key, $value] = array_map('trim', explode('=', $line, 2));
        if ($key === '') {
            continue;
        }
        putenv("$key=$value");
        $_ENV[$key] = $value;
        $_SERVER[$key] = $value;
    }
}

function envOrDefault(string $key, string $default = ''): string
{
    $value = getenv($key);
    return $value === false ? $default : $value;
}

function respond(array $payload, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES);
    exit;
}

function jsonInput(): array
{
    $raw = file_get_contents('php://input');
    $parsed = json_decode($raw ?: '', true);
    if (!is_array($parsed)) {
        respond(['error' => 'Invalid JSON body'], 400);
    }
    return $parsed;
}

function sanitizeId(string $id): string
{
    return preg_replace('/[^a-zA-Z0-9_-]/', '', $id);
}
