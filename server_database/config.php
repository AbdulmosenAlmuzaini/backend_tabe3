<?php
// Database Configuration
// CHANGE THESE TO YOUR HOSTINGER DATABASE DETAILS
define('DB_HOST', 'localhost');
define('DB_USER', 'user_tabe3_user'); // Example User
define('DB_PASS', 'EuDykaGabdS/w1Vs'); // Example Password
define('DB_NAME', 'user_tabe3_db'); // Example Database Name

// SECURITY: API Key (Must match the one in your React App)
define('API_SECRET_KEY', 'Tabe_App_Secret_Key_v1_998877');

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

// Handle Preflight Request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}


// DEBUGGING: Show errors (Disable this in production)
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

try {
    $pdo = new PDO("mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4", DB_USER, DB_PASS);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    http_response_code(500);
    echo JSON_encode(['error' => 'Database connection failed: ' . $e->getMessage()]);
    exit();
}
?>
