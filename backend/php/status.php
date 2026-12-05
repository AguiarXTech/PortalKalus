<?php
require 'conexao.php';
require 'resposta.php';
require 'dados_usuarios.php';
require 'dados_solicitacoes.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responderErro(405, 'Use POST.');
}

// POST: o atendente assume o caso e muda a situação; quem salva vira o responsável
$dados = json_decode(file_get_contents('php://input'), true);
$usuario = buscarUsuarioPorUid($pdo, $dados['uid'] ?? '');

if (!$usuario) {
    responderErro(401, 'Faça login novamente.');
}
if ($usuario['perfil'] !== 'atendente') {
    responderErro(403, 'Só a equipe do escritório muda a situação.');
}

$caso = buscarSolicitacao($pdo, (int) ($dados['id'] ?? 0));
if (!$caso) {
    responderErro(404, 'Solicitação não encontrada.');
}

$status = $dados['status'] ?? '';
$proximoPasso = trim($dados['proximo_passo'] ?? '');
$observacao = trim($dados['observacao'] ?? '');

if (!in_array($status, ['aberta', 'em_analise', 'aguardando_cliente', 'agendada', 'encerrada'])) {
    responderErro(400, 'Escolha a nova situação.');
}
if (mb_strlen($proximoPasso) > 255 || mb_strlen($observacao) > 255) {
    responderErro(400, 'Próximo passo e observação podem ter até 255 caracteres.');
}

// Campo vazio vira NULL no banco, como nos casos que ainda não têm próximo passo
mudarSituacao($pdo, $caso['id'], $status,
    $proximoPasso === '' ? null : $proximoPasso,
    $usuario['id'],
    $observacao === '' ? null : $observacao);

echo json_encode(['id' => $caso['id'], 'status' => $status]);
