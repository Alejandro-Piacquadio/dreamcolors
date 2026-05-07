<?php
header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/conexion.php';

$tipo = $_GET['tipo'] ?? '';
$servicios = [];

if ($tipo === 'estetica' || $tipo === 'peluqueria') {
    $stmt = $con->prepare('SELECT * FROM servicios WHERE tipoServicio = ? ORDER BY nombre');

    if (!$stmt) {
        http_response_code(500);
        echo json_encode(['mensaje' => 'No se pudo preparar la consulta.']);
        exit;
    }

    $stmt->bind_param('s', $tipo);
    $stmt->execute();
    $resultado = $stmt->get_result();
} else {
    $resultado = $con->query('SELECT * FROM servicios ORDER BY nombre');
}

if ($resultado) {
    $servicios = $resultado->fetch_all(MYSQLI_ASSOC);
}

echo json_encode($servicios);
