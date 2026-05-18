<?php
require_once __DIR__ . '/config.php';

setCorsHeaders();

// ---- Alaina ny route amin'ny query string ----
// URL ampiasaina : index.php?route=/posts
$uri    = '/' . trim($_GET['route'] ?? '', '/');
$method = $_SERVER['REQUEST_METHOD'];

// ---- ROUTES ----

// Test
if ($uri === '/' && $method === 'GET') {
    jsonResponse(['status' => 'API InfoBoard miasa OK']);
}

// Auth
if ($uri === '/auth/login' && $method === 'POST') {
    require __DIR__ . '/routes/auth.php'; exit;
}

// Categories
if ($uri === '/categories' && $method === 'GET') {
    require __DIR__ . '/routes/categories.php'; exit;
}

// Posts
if ($uri === '/posts' && $method === 'GET') {
    require __DIR__ . '/routes/posts.php'; exit;
}
if ($uri === '/posts' && $method === 'POST') {
    require __DIR__ . '/routes/posts.php'; exit;
}
if ($uri === '/posts/reorder' && $method === 'POST') {
    require __DIR__ . '/routes/posts.php'; exit;
}
if (preg_match('#^/posts/(\d+)$#', $uri, $matches) && $method === 'PUT') {
    require __DIR__ . '/routes/posts.php'; exit;
}
if (preg_match('#^/posts/(\d+)$#', $uri, $matches) && $method === 'DELETE') {
    require __DIR__ . '/routes/posts.php'; exit;
}

// Alerts
if ($uri === '/alerts' && $method === 'GET') {
    require __DIR__ . '/routes/alerts.php'; exit;
}
if ($uri === '/alerts' && $method === 'POST') {
    require __DIR__ . '/routes/alerts.php'; exit;
}
if (preg_match('#^/alerts/(\d+)$#', $uri, $matches) && $method === 'DELETE') {
    require __DIR__ . '/routes/alerts.php'; exit;
}

jsonResponse(['error' => 'Route introuvable', 'uri' => $uri, 'method' => $method], 404);
