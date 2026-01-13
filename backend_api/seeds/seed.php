<?php
require_once '../config/database.php';

try {
    $pdo = Database::getInstance();
    echo "Seeding Database...\n";

    // Clear existing data (Optional)
    // $pdo->exec("SET FOREIGN_KEY_CHECKS = 0");
    // $pdo->exec("TRUNCATE TABLE companies");
    // // ... truncate others
    // $pdo->exec("SET FOREIGN_KEY_CHECKS = 1");

    // 1. Seed Company
    $stmt = $pdo->prepare("INSERT INTO companies (id, name, owner_name, mobile_number, email, username, password, activities) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE name=name");
    $stmt->execute(['1', 'Future Tech Co', 'Ahmed Al-Saud', '0500000000', 'admin@tabe.sa', 'admin', 'admin', json_encode(['IT', 'Consulting'])]);
    
    // 2. Seed Services
    $stmtSrv = $pdo->prepare("INSERT INTO services (id, company_id, name, category, start_date, end_date, status) VALUES (?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE name=name");
    $stmtSrv->execute(['101', '1', 'Commercial Registration', 'Government', '2025-01-01', '2026-01-01', 'active']);

    echo "Seeding Complete success.\n";

} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
?>
