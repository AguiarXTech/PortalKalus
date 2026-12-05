<?php
require 'conexao.php';
require 'dados_usuarios.php';

header('Content-Type: application/json');

// POST: depois de criar a conta no Firebase, o JavaScript grava o usuário no MySQL
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $dados = json_decode(file_get_contents('php://input'), true);
    $uid = trim($dados['uid'] ?? '');
    $nome = trim($dados['nome'] ?? '');
    $email = trim($dados['email'] ?? '');
    $telefone = trim($dados['telefone'] ?? '');

    if ($uid === '' || $nome === '' || $email === '') {
        http_response_code(400);
        echo json_encode(['erro' => 'Preencha o nome e o e-mail.']);
        exit;
    }

    if (!buscarUsuarioPorUid($pdo, $uid)) {
        criarCliente($pdo, $uid, $nome, $email, $telefone);
    }

    echo json_encode(buscarUsuarioPorUid($pdo, $uid));
    exit;
}

// GET: devolve nome e perfil de quem fez login, para o JavaScript decidir a página
$usuario = buscarUsuarioPorUid($pdo, $_GET['uid'] ?? '');

if (!$usuario) {
    http_response_code(404);
    echo json_encode(['erro' => 'Esta conta ainda não está cadastrada no portal.']);
    exit;
}

echo json_encode($usuario);
