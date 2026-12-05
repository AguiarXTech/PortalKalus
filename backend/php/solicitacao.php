<?php
require 'conexao.php';
require 'resposta.php';
require 'dados_usuarios.php';
require 'dados_solicitacoes.php';

header('Content-Type: application/json');

// GET: detalhe de uma solicitação com o histórico de mudanças
$usuario = buscarUsuarioPorUid($pdo, $_GET['uid'] ?? '');

if (!$usuario) {
    responderErro(401, 'Faça login novamente.');
}

$caso = buscarSolicitacao($pdo, (int) ($_GET['id'] ?? 0));

// Para o cliente, o caso de outra pessoa é tratado como inexistente
if (!$caso || ($usuario['perfil'] === 'cliente' && $caso['cliente_id'] != $usuario['id'])) {
    responderErro(404, 'Solicitação não encontrada.');
}

$caso['historico'] = listarHistorico($pdo, $caso['id']);

echo json_encode($caso);
