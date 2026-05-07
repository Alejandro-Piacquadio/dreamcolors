<?php
require_once 'conexion.php';

$username = $_POST['username'];
$email = $_POST['email'];
$password = $_POST['password'];

if ($con->connect_error) {
    die('Conexion Fallida' . $con->connect_error);
}

$orden = "INSERT INTO users(username, email, password) VALUES ('$username', '$email', '$password')";
if ($con->query($orden) === TRUE) {
    header("Location: login.php");
    exit();
} else {
    echo "Error: " . $con->error;
}
$con->close();
?>