<?php
// setup_db.php - Run once to update database schema
// This script adds missing columns and tables to support full persistence.

require_once 'config.php';

try {
    echo "Starting Database Update...<br>";

    // 1. Update Services Table (Add logo and doc_url)
    try {
        $pdo->exec("ALTER TABLE services ADD COLUMN logo LONGTEXT");
        echo "Added 'logo' column to services.<br>";
    } catch (Exception $e) { /* Ignore if exists */ }

    try {
        $pdo->exec("ALTER TABLE services ADD COLUMN doc_url LONGTEXT");
        echo "Added 'doc_url' column to services.<br>";
    } catch (Exception $e) { /* Ignore if exists */ }

    // 2. Ensure doc_url is LONGTEXT in other tables (to support Base64 images)
    try {
        $pdo->exec("ALTER TABLE service_items MODIFY COLUMN doc_url LONGTEXT");
        echo "Updated 'doc_url' in service_items to LONGTEXT.<br>";
    } catch (Exception $e) { /* Ignore */ }

    try {
        $pdo->exec("ALTER TABLE employee_documents MODIFY COLUMN doc_url LONGTEXT");
        echo "Updated 'doc_url' in employee_documents to LONGTEXT.<br>";
    } catch (Exception $e) { /* Ignore */ }

    // 3. Create Violations Table (Removed FK constraint to avoid type mismatch errors)
    $pdo->exec("CREATE TABLE IF NOT EXISTS violations (
        id VARCHAR(50) PRIMARY KEY,
        company_id VARCHAR(50),
        authority VARCHAR(100),
        violation_number VARCHAR(100),
        violation_clause VARCHAR(255),
        amount DECIMAL(10, 2),
        date DATE,
        objection_start_date DATE,
        objection_end_date DATE,
        notes TEXT,
        attachment_json LONGTEXT,
        INDEX (company_id)
    )");
    echo "Created/Verified 'violations' table.<br>";

    // 4. Create Appointments Table
    $pdo->exec("CREATE TABLE IF NOT EXISTS appointments (
        id VARCHAR(50) PRIMARY KEY,
        company_id VARCHAR(50),
        title VARCHAR(255),
        date DATE,
        time TIME,
        notes TEXT,
        status VARCHAR(50),
        created_by VARCHAR(50),
        INDEX (company_id)
    )");
    echo "Created/Verified 'appointments' table.<br>";

    // 5. Create Invoices Table
    $pdo->exec("CREATE TABLE IF NOT EXISTS invoices (
        id VARCHAR(50) PRIMARY KEY,
        company_id VARCHAR(50),
        invoice_number VARCHAR(100),
        amount DECIMAL(10, 2),
        penalty_amount DECIMAL(10, 2),
        issue_date DATE,
        due_date DATE,
        status VARCHAR(50),
        INDEX (company_id)
    )");
    echo "Created/Verified 'invoices' table.<br>";

    echo "Database schema updated successfully. You can now use the app.";
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage();
}
?>
