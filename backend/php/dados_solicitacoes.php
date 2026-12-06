<?php
function areaExiste($pdo, $areaId) {
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM areas_direito WHERE id = ?");
    $stmt->execute([$areaId]);
    return $stmt->fetchColumn() > 0;
}

function listarCasosDoCliente($pdo, $clienteId) {
    $stmt = $pdo->prepare("SELECT s.id, s.titulo, s.status, s.criado_em, a.nome AS area
                             FROM solicitacoes s
                             JOIN areas_direito a ON a.id = s.area_id
                            WHERE s.cliente_id = ?
                         ORDER BY s.criado_em DESC, s.id DESC");
    $stmt->execute([$clienteId]);
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

// O WHERE recebe só os filtros escolhidos; os valores vão sempre pelo "?"
function listarFila($pdo, $status, $areaId, $urgencia, $busca) {
    $sql = "SELECT s.id, s.titulo, s.urgencia, s.status, s.criado_em,
                   a.nome AS area, c.nome AS cliente, r.nome AS responsavel
              FROM solicitacoes s
              JOIN areas_direito a ON a.id = s.area_id
              JOIN usuarios c ON c.id = s.cliente_id
         LEFT JOIN usuarios r ON r.id = s.responsavel_id
             WHERE 1 = 1";
    $valores = [];

    // "Em aberto" é tudo o que ainda não foi encerrado
    if ($status === 'em_aberto') {
        $sql .= " AND s.status <> 'encerrada'";
    } elseif ($status !== '') {
        $sql .= " AND s.status = ?";
        $valores[] = $status;
    }

    if ($areaId > 0) {
        $sql .= " AND s.area_id = ?";
        $valores[] = $areaId;
    }

    if ($urgencia !== '') {
        $sql .= " AND s.urgencia = ?";
        $valores[] = $urgencia;
    }

    // A busca procura no assunto, no nome do cliente e no número
    if ($busca !== '') {
        $sql .= " AND (s.titulo LIKE ? OR c.nome LIKE ? OR s.id = ?)";
        $valores[] = '%' . $busca . '%';
        $valores[] = '%' . $busca . '%';
        $valores[] = (int) $busca;
    }

    // Mais urgente primeiro; na mesma urgência, quem chegou antes
    $sql .= " ORDER BY FIELD(s.urgencia, 'alta', 'media', 'baixa'), s.criado_em, s.id";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($valores);
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

function criarSolicitacao($pdo, $clienteId, $areaId, $titulo, $descricao, $urgencia) {
    $stmt = $pdo->prepare("INSERT INTO solicitacoes (cliente_id, area_id, titulo, descricao, urgencia)
                           VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$clienteId, $areaId, $titulo, $descricao, $urgencia]);
    return (int) $pdo->lastInsertId();
}

function buscarSolicitacao($pdo, $id) {
    $stmt = $pdo->prepare("SELECT s.id, s.cliente_id, s.responsavel_id, s.titulo, s.descricao, s.urgencia, s.status,
                                  s.proximo_passo, s.criado_em, a.nome AS area,
                                  c.nome AS cliente, c.telefone, c.firebase_uid AS cliente_uid,
                                  r.nome AS responsavel
                             FROM solicitacoes s
                             JOIN areas_direito a ON a.id = s.area_id
                             JOIN usuarios c ON c.id = s.cliente_id
                        LEFT JOIN usuarios r ON r.id = s.responsavel_id
                            WHERE s.id = ?");
    $stmt->execute([$id]);
    return $stmt->fetch(PDO::FETCH_ASSOC);
}

function listarHistorico($pdo, $solicitacaoId) {
    $stmt = $pdo->prepare("SELECT h.status_anterior, h.status_novo, h.observacao, h.criado_em, u.nome AS autor
                             FROM historico_status h
                             JOIN usuarios u ON u.id = h.usuario_id
                            WHERE h.solicitacao_id = ?
                         ORDER BY h.criado_em DESC, h.id DESC");
    $stmt->execute([$solicitacaoId]);
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

// A solicitação e o histórico mudam juntos: se um falhar, o rollBack desfaz o outro
function mudarSituacao($pdo, $id, $statusNovo, $proximoPasso, $atendenteId, $observacao) {
    $pdo->beginTransaction();
    try {
        // FOR UPDATE trava a linha até o commit, para dois atendentes não salvarem ao mesmo tempo
        $atual = $pdo->prepare("SELECT status FROM solicitacoes WHERE id = ? FOR UPDATE");
        $atual->execute([$id]);
        $statusAnterior = $atual->fetchColumn();

        $pdo->prepare("UPDATE solicitacoes
                          SET status = ?, responsavel_id = ?, proximo_passo = ?
                        WHERE id = ?")
            ->execute([$statusNovo, $atendenteId, $proximoPasso, $id]);

        $pdo->prepare("INSERT INTO historico_status
                         (solicitacao_id, status_anterior, status_novo, usuario_id, observacao)
                       VALUES (?, ?, ?, ?, ?)")
            ->execute([$id, $statusAnterior, $statusNovo, $atendenteId, $observacao]);

        $pdo->commit();
    } catch (Exception $e) {
        $pdo->rollBack();
        throw $e;
    }
}
