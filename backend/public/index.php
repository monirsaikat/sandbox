<?php

declare(strict_types=1);

require __DIR__ . '/../src/helpers.php';

// Load environment variables from .env if present.
loadEnv(__DIR__ . '/../.env');
require __DIR__ . '/../src/Database.php';

// Basic headers for API + CORS (adjust origin in production).
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

$path = rtrim(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/', '/');
$path = $path === '' ? '/' : $path;
$method = $_SERVER['REQUEST_METHOD'];

$db = new Database();
$pdo = $db->pdo();

if ($path === '/api/health') {
    respond(['status' => 'ok']);
}

if ($path === '/api/devices' && $method === 'GET') {
    $stmt = $pdo->query('SELECT external_id AS id, type, name, settings FROM devices ORDER BY id ASC');
    $rows = $stmt->fetchAll();
    $devices = array_map(fn ($row) => [
        'id' => $row['id'],
        'type' => $row['type'],
        'name' => $row['name'],
        'settings' => json_decode($row['settings'], true),
    ], $rows);

    respond(['devices' => $devices]);
}

if ($path === '/api/devices' && $method === 'POST') {
    $body = jsonInput();
    $devices = $body['devices'] ?? null;

    if (!is_array($devices)) {
        respond(['error' => 'devices must be an array'], 400);
    }

    $insert = $pdo->prepare(
        'INSERT INTO devices (external_id, type, name, settings, created_at) VALUES (:external_id, :type, :name, :settings, NOW())'
    );

    try {
        $pdo->beginTransaction();
        $pdo->exec('DELETE FROM devices');

        foreach ($devices as $device) {
            if (!isset($device['id'], $device['type'], $device['name'], $device['settings'])) {
                continue;
            }

            $insert->execute([
                ':external_id' => sanitizeId((string) $device['id']),
                ':type' => $device['type'],
                ':name' => $device['name'],
                ':settings' => json_encode($device['settings']),
            ]);
        }
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        respond(['error' => 'Failed to save devices', 'details' => $e->getMessage()], 500);
    }

    respond(['success' => true]);
}

if ($path === '/api/presets' && $method === 'GET') {
    $stmt = $pdo->query('SELECT id, name, devices, created_at FROM presets ORDER BY id DESC');
    $rows = $stmt->fetchAll();
    $presets = array_map(fn ($row) => [
        'id' => (string) $row['id'],
        'name' => $row['name'],
        'devices' => json_decode($row['devices'], true),
        'createdAt' => $row['created_at'],
    ], $rows);

    respond(['presets' => $presets]);
}

if ($path === '/api/presets' && $method === 'POST') {
    $body = jsonInput();
    $name = trim((string) ($body['name'] ?? ''));
    $devices = $body['devices'] ?? null;

    if ($name === '' || !is_array($devices) || count($devices) === 0) {
        respond(['error' => 'Preset requires a name and at least one device'], 400);
    }

    $stmt = $pdo->prepare('INSERT INTO presets (name, devices, created_at) VALUES (:name, :devices, NOW())');

    try {
        $stmt->execute([
            ':name' => $name,
            ':devices' => json_encode($devices),
        ]);
        $id = $pdo->lastInsertId();
    } catch (Throwable $e) {
        respond(['error' => 'Failed to save preset', 'details' => $e->getMessage()], 500);
    }

    respond([
        'preset' => [
            'id' => (string) $id,
            'name' => $name,
            'devices' => $devices,
        ],
    ], 201);
}

if (preg_match('#^/api/presets/(\d+)$#', $path, $matches) && $method === 'GET') {
    $presetId = (int) $matches[1];
    $stmt = $pdo->prepare('SELECT id, name, devices, created_at FROM presets WHERE id = :id LIMIT 1');
    $stmt->execute([':id' => $presetId]);
    $preset = $stmt->fetch();

    if (!$preset) {
        respond(['error' => 'Preset not found'], 404);
    }

    respond([
        'preset' => [
            'id' => (string) $preset['id'],
            'name' => $preset['name'],
            'devices' => json_decode($preset['devices'], true),
            'createdAt' => $preset['created_at'],
        ],
    ]);
}

respond(['error' => 'Not found'], 404);
