<?php
require_once __DIR__ . '/../config.php';
$stmt = getDB()->query('SELECT id, slug, label, color FROM categories ORDER BY id');
jsonResponse($stmt->fetchAll());
