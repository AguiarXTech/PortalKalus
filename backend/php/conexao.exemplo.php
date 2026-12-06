<?php
$pdo = new PDO("mysql:host=localhost;dbname=kalus;charset=utf8mb4", "root", "");
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$pdo->exec("SET time_zone = '-03:00'");
