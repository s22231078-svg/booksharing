<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

require_once __DIR__ . '/../config/database.php';

try {
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'GET') {
        $statement = $pdo->query(
            'SELECT id, title, author, category FROM books ORDER BY id DESC'
        );
        echo json_encode($statement->fetchAll(), JSON_THROW_ON_ERROR);
        exit;
    }

    if ($method === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true, 512, JSON_THROW_ON_ERROR);
        if (!is_array($input)) {
            http_response_code(400);
            echo json_encode(['error' => 'Expected a JSON object.']);
            exit;
        }

        $title = trim((string) ($input['title'] ?? ''));
        $author = trim((string) ($input['author'] ?? ''));
        $category = trim((string) ($input['category'] ?? ''));
        $validCategories = ['Fiction', 'Non-fiction', 'Biography'];

        if ($title === '' || mb_strlen($title) > 160 || $author === '' || mb_strlen($author) > 160 || !in_array($category, $validCategories, true)) {
            http_response_code(422);
            echo json_encode(['error' => 'Provide a title and author (up to 160 characters) and a valid category.']);
            exit;
        }

        $statement = $pdo->prepare(
            'INSERT INTO books (title, author, category) VALUES (:title, :author, :category)'
        );
        $statement->execute([
            ':title' => $title,
            ':author' => $author,
            ':category' => $category,
        ]);

        http_response_code(201);
        echo json_encode([
            'id' => (int) $pdo->lastInsertId(),
            'title' => $title,
            'author' => $author,
            'category' => $category,
        ], JSON_THROW_ON_ERROR);
        exit;
    }

    if ($method === 'DELETE') {
        $id = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT, [
            'options' => ['min_range' => 1],
        ]);

        if ($id === false) {
            http_response_code(422);
            echo json_encode(['error' => 'A valid positive book ID is required.']);
            exit;
        }

        $statement = $pdo->prepare('DELETE FROM books WHERE id = :id');
        $statement->execute([':id' => $id]);

        if ($statement->rowCount() === 0) {
            http_response_code(404);
            echo json_encode(['error' => 'Book not found.']);
            exit;
        }

        http_response_code(204);
        exit;
    }

    header('Allow: GET, POST, DELETE');
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed.']);
} catch (JsonException $exception) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid JSON request.']);
} catch (Throwable $exception) {
    error_log('Booksharing API error: ' . $exception->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Server error.']);
}
