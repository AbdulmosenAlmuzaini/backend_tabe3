<?php
// backend_api/public/index.php

// 1. Auto-Load Classes (Simple generic autoloader)
spl_autoload_register(function ($class_name) {
    // Map class names to file paths
    $paths = [
        '../config/',
        '../src/Controllers/',
        '../src/Services/',
        '../src/Models/',
        '../src/Middleware/',
        '../src/Utils/'
    ];

    foreach ($paths as $path) {
        $file = __DIR__ . '/' . $path . $class_name . '.php';
        if (file_exists($file)) {
            require_once $file;
            return;
        }
    }
});

// 2. Handle CORS & Errors
CorsMiddleware::handle();
ini_set('display_errors', 0); // Hide errors in production JSON
error_reporting(E_ALL);

// 3. Router logic
$requestUri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$scriptName = $_SERVER['SCRIPT_NAME'];
$scriptDir = dirname($scriptName);

// Normalize Slashes
$scriptDir = str_replace('\\', '/', $scriptDir);
$requestUri = str_replace('\\', '/', $requestUri);

// Remove Script Directory from URI to get relative path
if ($scriptDir !== '/' && strpos($requestUri, $scriptDir) === 0) {
    $path = substr($requestUri, strlen($scriptDir));
} else {
    $path = $requestUri;
}
$path = '/' . ltrim($path, '/'); // Ensure leading slash

// Debug if needed (Remove in prod)
// echo json_encode(['debug_path' => $path]); exit();

// Simple Routing Map (Using $path instead of $uri)
try {
    // Test Route (Health Check)
    if ($path === '/api/health') {
        echo json_encode(['status' => 'ok', 'message' => 'Backend is running', 'path' => $path]);
        exit();
    }

    // Database Connection Test Route
    if ($path === '/api/test-db') {
        try {
            $db = Database::getInstance();
            $stmt = $db->query("SELECT * FROM companies");
            $companies = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode(['status' => 'success', 'message' => 'Connected to DB successfully', 'companies_count' => count($companies), 'data' => $companies]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['status' => 'error', 'message' => 'Database Error: ' . $e->getMessage()]);
        }
        exit();
    }

    // Auth Routes
    if ($path === '/api/auth/login' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $controller = new AuthController();
        $controller->login();
        exit();
    }

    // Data Routes (Protected)
    // Using starts_with for query params or sub-resources if any (though here we use exact match mostly)
    if ($path === '/api/companies' && $_SERVER['REQUEST_METHOD'] === 'GET') {
         // Verify Token
         $auth = new AuthMiddleware();
         $user = $auth->validateToken(); 
         
        $controller = new DataController();
        $controller->getCompanies();
        exit();
    }

    if ($path === '/api/companies' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $auth = new AuthMiddleware();
        $auth->validateToken();

        $controller = new DataController();
        $controller->createCompany();
        exit();
    }

    // Data Sync Routes
    if ($path === '/api/sync' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $auth = new AuthMiddleware();
        $auth->validateToken();

        $controller = new DataController();
        $controller->sync();
        exit();
    }

    if ($path === '/api/services' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $auth = new AuthMiddleware();
        $auth->validateToken();

        $controller = new DataController();
        $controller->createService();
        exit();
    }

    if ($path === '/api/upload' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $auth = new AuthMiddleware();
        $auth->validateToken();

        $controller = new DataController();
        $controller->uploadFile();
        exit();
    }

    // 404
    http_response_code(404);
    $debug = "Path: '$path', Method: '{$_SERVER['REQUEST_METHOD']}'";
    echo json_encode([
        'error' => "Endpoint not found. Debug: $debug", 
        'path' => $path, 
        'method' => $_SERVER['REQUEST_METHOD'], 
        'uri' => $_SERVER['REQUEST_URI']
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
