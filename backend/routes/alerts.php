<?php
require_once __DIR__ . '/../config.php';

$uri    = '/' . trim($_GET['route'] ?? '', '/');
$method = $_SERVER['REQUEST_METHOD'];
$db     = getDB();

preg_match('#^/alerts/(\d+)$#', $uri, $m);
$id = isset($m[1]) ? (int)$m[1] : null;

if ($method === 'GET') {
    $stmt = $db->query("
        SELECT id, message, expires_at, active
        FROM alerts
        WHERE active = 1 AND (expires_at IS NULL OR expires_at >= CURDATE())
        ORDER BY id DESC
    ");
    jsonResponse($stmt->fetchAll());
}

if ($method === 'POST') {
    requireAuth();
    $body      = getBody();
    $message   = trim($body['message'] ?? '');
    $expiresAt = $body['expires_at'] ?? null;
    if (!$message) jsonResponse(array('error' => 'Message requis'), 400);
    $stmt = $db->prepare('INSERT INTO alerts (message, expires_at) VALUES (?,?)');
    $stmt->execute(array($message, $expiresAt ?: null));
    jsonResponse(array('id' => $db->lastInsertId(), 'message' => $message), 201);
}

if ($method === 'DELETE' && $id) {
    requireAuth();
    $db->prepare('DELETE FROM alerts WHERE id = ?')->execute(array($id));
    jsonResponse(array('success' => true));
}

jsonResponse(array('error' => 'Méthode non autorisée'), 405);
