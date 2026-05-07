<?php
header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/conexion.php';

$menu = [
    'peluqueria' => [],
    'tratamientos' => [],
    'estetica' => [],
    'bonos' => []
];

$esTratamientoCapilar = function ($nombre) {
    $nombre = mb_strtolower($nombre, 'UTF-8');
    $palabras = ['tratamiento', 'queratina', 'botox', 'promocion', 'promoción', 'extra producto'];

    foreach ($palabras as $palabra) {
        if (str_contains($nombre, $palabra)) {
            return true;
        }
    }

    return false;
};

$resultado = $con->query('SELECT id, nombre, tipoServicio FROM servicios ORDER BY nombre ASC');

if ($resultado) {
    while ($servicio = $resultado->fetch_assoc()) {
        $item = [
            'id' => (int)$servicio['id'],
            'nombre' => $servicio['nombre']
        ];

        if ($servicio['tipoServicio'] === 'estetica') {
            $menu['estetica'][] = $item;
            continue;
        }

        if ($esTratamientoCapilar($servicio['nombre'])) {
            $menu['tratamientos'][] = $item;
            continue;
        }

        $menu['peluqueria'][] = $item;
    }
}

$bonos = $con->query('SELECT id, titulo AS nombre FROM bonos WHERE activa = 1 ORDER BY titulo ASC');

if ($bonos) {
    while ($bono = $bonos->fetch_assoc()) {
        $menu['bonos'][] = [
            'id' => (int)$bono['id'],
            'nombre' => $bono['nombre']
        ];
    }
}

$promociones = $con->query('SELECT id, titulo AS nombre FROM promociones WHERE activa = 1 ORDER BY titulo ASC');

if ($promociones) {
    while ($promocion = $promociones->fetch_assoc()) {
        $menu['tratamientos'][] = [
            'id' => (int)$promocion['id'],
            'nombre' => $promocion['nombre']
        ];
    }
}

echo json_encode($menu);
?>
