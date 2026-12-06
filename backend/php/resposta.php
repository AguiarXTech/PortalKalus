<?php
function responderErro($codigo, $mensagem) {
    http_response_code($codigo);
    echo json_encode(['erro' => $mensagem]);
    exit;
}
