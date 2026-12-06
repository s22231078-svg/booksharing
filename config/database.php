<?php
declare(strict_types=1);

/**
 * PDO connection for the Booksharing MySQL database.
 * Set BOOKSHARING_DB_PASSWORD in the PHP hosting environment. Never commit
 * the database password or expose this file through a static-only host.
 */
$host = getenv('BOOKSHARING_DB_HOST') ?: 'localhost';
$dbname = getenv('BOOKSHARING_DB_NAME') ?: '2026-27_s22231078';
$username = getenv('BOOKSHARING_DB_USER') ?: '2026-27_s22231078';
$password = getenv('BOOKSHARING_DB_PASSWORD');

if ($password === false || $password === '') {
    http_response_code(500);
    error_log('BOOKSHARING_DB_PASSWORD is not configured.');
    exit('Database is not configured.');
}

try {
    $pdo = new PDO(
        "mysql:host={$host};dbname={$dbname};charset=utf8mb4",
        $username,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]
    );
} catch (PDOException $exception) {
    http_response_code(500);
    error_log('Booksharing database connection failed: ' . $exception->getMessage());
    exit('Could not connect to the database.');
}
