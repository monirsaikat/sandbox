<?php

declare(strict_types=1);

class Database
{
    private ?PDO $pdo = null;

    public function __construct()
    {
        $host = envOrDefault('DB_HOST', '127.0.0.1');
        $port = envOrDefault('DB_PORT', '3306');
        $dbName = envOrDefault('DB_NAME', 'device_sandbox');
        $user = envOrDefault('DB_USER', 'root');
        $pass = envOrDefault('DB_PASS', 'root');

        $dsn = "mysql:host={$host};port={$port};dbname={$dbName};charset=utf8mb4";

        try {
            $this->pdo = new PDO($dsn, $user, $pass, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]);
        } catch (PDOException $e) {
            respond(['error' => 'Database connection failed', 'details' => $e->getMessage()], 500);
        }
    }

    public function pdo(): PDO
    {
        if ($this->pdo === null) {
            throw new RuntimeException('PDO not initialized');
        }

        return $this->pdo;
    }
}
