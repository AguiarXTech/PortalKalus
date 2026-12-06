<?php
require 'conexao.php';
require 'resposta.php';
require 'dados_usuarios.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $dados = json_decode(file_get_contents('php://input'), true);
    $uid = trim($dados['uid'] ?? '');
    $nome = trim($dados['nome'] ?? '');
    $email = trim($dados['email'] ?? '');
    $telefone = trim($dados['telefone'] ?? '');

    if ($uid === '' || $nome === '' || $email === '') {
        responderErro(400, 'Preencha o nome e o e-mail.');
    }

    if (!buscarUsuarioPorUid($pdo, $uid)) {
        if (emailJaCadastrado($pdo, $email)) {
            responderErro(400, 'Este e-mail já está cadastrado no portal com outra conta.');
        }
        criarCliente($pdo, $uid, $nome, $email, $telefone);
    }

    echo json_encode(buscarUsuarioPorUid($pdo, $uid));
    exit;
}

$usuario = buscarUsuarioPorUid($pdo, $_GET['uid'] ?? '');

if (!$usuario) {
    responderErro(404, 'Esta conta ainda não está cadastrada no portal.');
}

echo json_encode($usuario);
