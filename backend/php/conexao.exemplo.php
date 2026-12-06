<?php
// Copie este arquivo para conexao.php e coloque os dados do seu banco
$pdo = new PDO("mysql:host=localhost;dbname=kalus;charset=utf8mb4", "root", "");
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
// Horário de Brasília: o MySQL da hospedagem usa outro fuso
$pdo->exec("SET time_zone = '-03:00'");
