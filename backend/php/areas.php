<?php
require 'conexao.php';

header('Content-Type: application/json');

$stmt = $pdo->query("SELECT id, nome FROM areas_direito ORDER BY nome");
$areas = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode($areas);
