<?php
function buscarUsuarioPorUid($pdo, $uid) {
    $stmt = $pdo->prepare("SELECT id, nome, email, perfil FROM usuarios WHERE firebase_uid = ?");
    $stmt->execute([$uid]);
    return $stmt->fetch(PDO::FETCH_ASSOC);
}

// O perfil não é enviado: o banco grava 'cliente' por padrão, e atendente só é definido direto no MySQL
function criarCliente($pdo, $uid, $nome, $email, $telefone) {
    $stmt = $pdo->prepare("INSERT INTO usuarios (firebase_uid, nome, email, telefone) VALUES (?, ?, ?, ?)");
    $stmt->execute([$uid, $nome, $email, $telefone]);
}
