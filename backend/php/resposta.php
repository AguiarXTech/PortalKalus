<?php
// Devolve um erro em JSON com o código HTTP certo e encerra o script
function responderErro($codigo, $mensagem) {
    http_response_code($codigo);
    echo json_encode(['erro' => $mensagem]);
    exit;
}
