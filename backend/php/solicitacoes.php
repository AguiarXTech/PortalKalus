<?php
require 'conexao.php';
require 'resposta.php';
require 'dados_usuarios.php';
require 'dados_solicitacoes.php';

header('Content-Type: application/json');

// O cliente não digita título: usamos o começo do relato, cortando na última palavra inteira
function gerarTitulo($texto) {
    if (mb_strlen($texto) <= 80) {
        return $texto;
    }
    $corte = mb_substr($texto, 0, 80);
    $espaco = mb_strrpos($corte, ' ');
    return ($espaco ? mb_substr($corte, 0, $espaco) : $corte) . '...';
}

// POST: cliente abre uma solicitação
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $dados = json_decode(file_get_contents('php://input'), true);
    $usuario = buscarUsuarioPorUid($pdo, $dados['uid'] ?? '');

    if (!$usuario) {
        responderErro(401, 'Faça login novamente.');
    }
    if ($usuario['perfil'] !== 'cliente') {
        responderErro(403, 'Só clientes abrem solicitações.');
    }

    $areaId = (int) ($dados['area_id'] ?? 0);
    $descricao = trim($dados['descricao'] ?? '');
    $urgencia = $dados['urgencia'] ?? '';

    if (!areaExiste($pdo, $areaId)) {
        responderErro(400, 'Escolha a área do seu caso.');
    }
    if ($descricao === '') {
        responderErro(400, 'Conte o que aconteceu.');
    }
    if (mb_strlen($descricao) > 2000) {
        responderErro(400, 'O relato pode ter até 2000 caracteres.');
    }
    if (!in_array($urgencia, ['baixa', 'media', 'alta'])) {
        responderErro(400, 'Diga se o caso é urgente.');
    }

    $id = criarSolicitacao($pdo, $usuario['id'], $areaId, gerarTitulo($descricao), $descricao, $urgencia);
    echo json_encode(['id' => $id]);
    exit;
}

// GET: o atendente recebe a fila com os filtros; o cliente, só as próprias solicitações
$usuario = buscarUsuarioPorUid($pdo, $_GET['uid'] ?? '');

if (!$usuario) {
    responderErro(401, 'Faça login novamente.');
}

if ($usuario['perfil'] === 'atendente') {
    $status = $_GET['status'] ?? '';
    $areaId = (int) ($_GET['area_id'] ?? 0);
    $urgencia = $_GET['urgencia'] ?? '';
    $busca = trim($_GET['q'] ?? '');

    echo json_encode(listarFila($pdo, $status, $areaId, $urgencia, $busca));
    exit;
}

echo json_encode(listarCasosDoCliente($pdo, $usuario['id']));
