<?php
// ISOLATED DATABASE CONNECTION TEST
// Upload this file as 'test_db.php' to the same folder as api.php

ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

echo "<h1>Database Connection Test</h1>";

// Explicitly defining credentials inside the file to rule out config.php issues
$host = 'localhost';
$user = 'user_tabe3_user';
$pass = 'EuDykaGabdS/w1Vs';
$db   = 'user_tabe3_db';

echo "<p>Attempting to connect to database: <strong>$db</strong> with user: <strong>$user</strong>...</p>";

try {
    $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8mb4", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    echo "<h2 style='color:green'>SUCCESS! Connected to Database.</h2>";
    
    // Check tables
    $stmt = $pdo->query("SHOW TABLES");
    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    echo "<p>Tables found: " . implode(", ", $tables) . "</p>";

} catch (PDOException $e) {
    echo "<h2 style='color:red'>CONNECTION FAILED</h2>";
    echo "<p>Error Message: " . $e->getMessage() . "</p>";
}
?>
