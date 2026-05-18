<?php
require_once __DIR__ . '/../config.php';

$uri    = '/' . trim($_GET['route'] ?? '', '/');
$method = $_SERVER['REQUEST_METHOD'];
$db     = getDB();

preg_match('#^/posts/(\d+)$#', $uri, $m);
$id = isset($m[1]) ? (int)$m[1] : null;

if ($method === 'GET') {
    $stmt = $db->query("
        SELECT p.id, p.title, p.body, p.display_order, p.expires_at, p.active,
               c.slug AS category_slug, c.label AS category_label, c.color AS category_color,
               p.category_id
        FROM posts p
        JOIN categories c ON c.id = p.category_id
        WHERE p.active = 1
          AND (p.expires_at IS NULL OR p.expires_at >= CURDATE())
        ORDER BY p.display_order ASC, p.created_at DESC
    ");
    jsonResponse($stmt->fetchAll());
}

if ($method === 'POST' && $uri === '/posts/reorder') {
    requireAuth();
    $body  = getBody();
    $order = $body['order'] ?? array();
    $stmt  = $db->prepare('UPDATE posts SET display_order = ? WHERE id = ?');
    foreach ($order as $idx => $postId) {
        $stmt->execute(array($idx + 1, (int)$postId));
    }
    jsonResponse(array('success' => true));
}

if ($method === 'POST') {
    requireAuth();
    $body       = getBody();
    $title      = trim($body['title'] ?? '');
    $bodyText   = trim($body['body'] ?? '');
    $categoryId = (int)($body['category_id'] ?? 0);
    $expiresAt  = $body['expires_at'] ?? null;

    if (!$title || !$categoryId) {
        jsonResponse(array('error' => 'Titre et catégorie requis'), 400);
    }

    $maxOrder = $db->query('SELECT COALESCE(MAX(display_order),0)+1 FROM posts')->fetchColumn();
    $stmt = $db->prepare('INSERT INTO posts (title, body, category_id, display_order, expires_at) VALUES (?,?,?,?,?)');
    $stmt->execute(array($title, $bodyText, $categoryId, $maxOrder, $expiresAt ?: null));
    $newId = $db->lastInsertId();

    $row = $db->prepare("
        SELECT p.*, c.slug AS category_slug, c.label AS category_label, c.color AS category_color
        FROM posts p JOIN categories c ON c.id = p.category_id WHERE p.id = ?
    ");
    $row->execute(array($newId));
    jsonResponse($row->fetch(), 201);
}

if ($method === 'PUT' && $id) {
    requireAuth();
    $body       = getBody();
    $title      = trim($body['title'] ?? '');
    $bodyText   = trim($body['body'] ?? '');
    $categoryId = (int)($body['category_id'] ?? 0);
    $expiresAt  = $body['expires_at'] ?? null;
    $active     = isset($body['active']) ? (int)$body['active'] : 1;

    if (!$title || !$categoryId) {
        jsonResponse(array('error' => 'Titre et catégorie requis'), 400);
    }

    $stmt = $db->prepare('UPDATE posts SET title=?, body=?, category_id=?, expires_at=?, active=? WHERE id=?');
    $stmt->execute(array($title, $bodyText, $categoryId, $expiresAt ?: null, $active, $id));
    jsonResponse(array('success' => true));
}

if ($method === 'DELETE' && $id) {
    requireAuth();
    $db->prepare('DELETE FROM posts WHERE id = ?')->execute(array($id));
    jsonResponse(array('success' => true));
}

jsonResponse(array('error' => 'Méthode non autorisée'), 405);
