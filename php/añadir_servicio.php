<?php
session_start();
header('Content-Type: application/json');
require __DIR__ . '/conexion.php';

if (($_SESSION['usuario']['rol'] ?? '') !== 'admin') {
    http_response_code(403);
    echo json_encode(['mensaje' => 'No autorizado.']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['mensaje' => 'Metodo no permitido.']);
    exit;
}

$nombre = trim($_POST['nombre'] ?? '');
$descripcion = trim($_POST['descripcion'] ?? '');
$precio = $_POST['precio'] ?? '';
$duracion = $_POST['duracion_minutos'] ?? '';
$tipo = $_POST['tipoServicio'] ?? '';

$errores = [];
if ($nombre === '') {
    $errores[] = 'El nombre es obligatorio.';
}
if (!is_numeric($precio) || (float)$precio < 0) {
    $errores[] = 'Precio invalido.';
}
if (!is_numeric($duracion) || (int)$duracion <= 0) {
    $errores[] = 'Duracion invalida.';
}
if ($tipo !== 'estetica' && $tipo !== 'peluqueria') {
    $errores[] = 'Categoria invalida.';
}

if ($errores) {
    http_response_code(400);
    echo json_encode(['mensaje' => 'Revisa los datos.', 'errores' => $errores]);
    exit;
}

$precio = (float)$precio;
$duracion = (int)$duracion;
$stmt = $con->prepare('INSERT INTO servicios (nombre, descripcion, precio, duracion_minutos, tipoServicio) VALUES (?, ?, ?, ?, ?)');

if (!$stmt) {
    http_response_code(500);
    echo json_encode(['mensaje' => 'No se pudo preparar el alta del servicio.']);
    exit;
}

$stmt->bind_param('ssdis', $nombre, $descripcion, $precio, $duracion, $tipo);

if (!$stmt->execute()) {
    http_response_code(500);
    echo json_encode(['mensaje' => 'No se pudo guardar el servicio.']);
    exit;
}

echo json_encode(['mensaje' => 'Servicio anadido correctamente.', 'id' => $con->insert_id]);
?>
