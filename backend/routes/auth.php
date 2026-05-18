<?php
require_once __DIR__ . '/../config.php';

$body     = getBody();
$username = trim($body['username'] ?? '');
$password = $body['password'] ?? '';

if (!$username || !$password) {
    jsonResponse(array('error' => 'Identifiants requis'), 400);
}

$db   = getDB();
$stmt = $db->prepare('SELECT id, username, email, password FROM admins WHERE username = ? OR email = ? LIMIT 1');
$stmt->execute(array($username, $username));
$admin = $stmt->fetch();

if (!$admin || !password_verify($password, $admin['password'])) {
    jsonResponse(array('error' => 'Identifiants incorrects'), 401);
}

$token = jwtEncode(array(
    'id'       => $admin['id'],
    'username' => $admin['username'],
    'email'    => $admin['email'],
));

jsonResponse(array(
    'token' => $token,
    'user'  => array(
        'id'       => $admin['id'],
        'username' => $admin['username'],
        'email'    => $admin['email'],
    ),
));
