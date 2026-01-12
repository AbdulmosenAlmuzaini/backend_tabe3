<?php
// Display Errors (Disable in Production)
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// Set Headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, X-Api-Key");
header("Content-Type: application/json; charset=UTF-8");

// Handle Preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'config.php';

// --- SECURITY CHECK ---
$clientKey = '';
if (isset($_SERVER['HTTP_X_API_KEY'])) {
    $clientKey = $_SERVER['HTTP_X_API_KEY'];
}

// Fallback headers check
if (empty($clientKey)) {
    $allHeaders = [];
    foreach ($_SERVER as $name => $value) {
        if (substr($name, 0, 5) == 'HTTP_') {
            $allHeaders[str_replace(' ', '-', ucwords(strtolower(str_replace('_', ' ', substr($name, 5)))))] = $value;
        }
    }
    if (isset($allHeaders['X-Api-Key'])) {
        $clientKey = $allHeaders['X-Api-Key'];
    }
}

if ($clientKey !== API_SECRET_KEY) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized: Invalid API Key']);
    exit();
}

// --- MAIN LOGIC ---
$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

if ($method === 'GET') {
    // --- READ DATA FROM DATABASE ---
    try {
        // 1. Get Settings (Nationalities, Categories, etc.)
        $settings = [];
        $stmt = $pdo->query("SELECT * FROM settings");
        while ($row = $stmt->fetch()) {
            $settings[$row['key_name']] = json_decode($row['value']);
        }

        // 2. Get Companies (and nested relations)
        $companies = [];
        $stmt = $pdo->query("SELECT * FROM companies");
        $companiesRaw = $stmt->fetchAll();

        foreach ($companiesRaw as $comp) {
            $compId = $comp['id'];
            
            // Fetch Services
            $stmtServices = $pdo->prepare("SELECT * FROM services WHERE company_id = ?");
            $stmtServices->execute([$compId]);
            $services = $stmtServices->fetchAll();

            foreach ($services as &$srv) {
                // Map DB columns to Frontend props
                $srv['startDate'] = $srv['start_date'];
                $srv['endDate'] = $srv['end_date'];
                $srv['dueDate'] = $srv['due_date'];
                
                // Construct document object if url exists
                if (!empty($srv['doc_url'])) {
                    $srv['document'] = ['url' => $srv['doc_url'], 'name' => 'Document', 'type' => 'application/pdf']; 
                }
                
                $stmtItems = $pdo->prepare("SELECT * FROM service_items WHERE service_id = ?");
                $stmtItems->execute([$srv['id']]);
                $items = $stmtItems->fetchAll();

                foreach ($items as &$item) {
                    $item['startDate'] = $item['start_date'];
                    $item['endDate'] = $item['end_date'];
                    $item['docUrl'] = $item['doc_url'];
                    if (!empty($item['doc_url'])) {
                        $item['document'] = ['url' => $item['doc_url']];
                    }
                }
                $srv['items'] = $items;
            }

            // Fetch Employees
            $stmtEmps = $pdo->prepare("SELECT * FROM employees WHERE company_id = ?");
            $stmtEmps->execute([$compId]);
            $employees = $stmtEmps->fetchAll();

            foreach ($employees as &$emp) {
                $emp['jobTitle'] = $emp['job_title'];
                $emp['salaryAmount'] = $emp['salary'];

                $stmtDocs = $pdo->prepare("SELECT * FROM employee_documents WHERE employee_id = ?");
                $stmtDocs->execute([$emp['id']]);
                $docs = $stmtDocs->fetchAll();

                foreach ($docs as &$doc) {
                    $doc['startDate'] = $doc['start_date'];
                    $doc['endDate'] = $doc['end_date'];
                    $doc['docUrl'] = $doc['doc_url'];
                    // Construct document object
                     if (!empty($doc['doc_url'])) {
                        $doc['document'] = ['url' => $doc['doc_url'], 'name' => $doc['name'], 'type' => $doc['type']];
                    }
                }
                $emp['documents'] = $docs;
            }
            
            // Fetch Violations
            $stmtVio = $pdo->prepare("SELECT * FROM violations WHERE company_id = ?");
            $stmtVio->execute([$compId]);
            $violations = $stmtVio->fetchAll();
            foreach ($violations as &$vio) {
                $vio['violationNumber'] = $vio['violation_number'];
                $vio['violationClause'] = $vio['violation_clause'];
                $vio['objectionStartDate'] = $vio['objection_start_date'];
                $vio['objectionEndDate'] = $vio['objection_end_date'];
                if (!empty($vio['attachment_json'])) {
                    $vio['attachment'] = json_decode($vio['attachment_json']);
                }
            }

            // Fetch Appointments
            $stmtApt = $pdo->prepare("SELECT * FROM appointments WHERE company_id = ?");
            $stmtApt->execute([$compId]);
            $appointments = $stmtApt->fetchAll();
            
            // Fetch Invoices
            $stmtInv = $pdo->prepare("SELECT * FROM invoices WHERE company_id = ?");
            $stmtInv->execute([$compId]);
            $invoices = $stmtInv->fetchAll();
            foreach ($invoices as &$inv) {
                $inv['invoiceNumber'] = $inv['invoice_number'];
                $inv['penaltyAmount'] = $inv['penalty_amount'];
                $inv['issueDate'] = $inv['issue_date'];
                $inv['dueDate'] = $inv['due_date'];
            }

            // Assign to Company Object
            $comp['services'] = $services;
            $comp['employees'] = $employees;
            $comp['violations'] = $violations;
            $comp['appointments'] = $appointments;
            $comp['invoices'] = $invoices;
            $comp['activities'] = json_decode($comp['activities'] ?? '[]');
            
            // Fallback for older single 'activity' field
            if (empty($comp['activities']) && !empty($comp['activity'])) {
                $comp['activities'] = [$comp['activity']];
            }

            $companies[] = $comp;
        }

        // 3. Get Tasks
        $stmt = $pdo->query("SELECT * FROM tasks");
        $tasks = $stmt->fetchAll();

        // 4. Get Gov Platforms
        $stmt = $pdo->query("SELECT * FROM gov_platforms");
        $platforms = $stmt->fetchAll();

        // Return Complete Data Payload
        echo json_encode([
            'companies' => $companies,
            'tasks' => $tasks,
            'platforms' => $platforms,
            'nationalities' => $settings['nationalities'] ?? [],
            'categories' => $settings['categories'] ?? [],
            'activities' => $settings['activities'] ?? [],
            'authorities' => $settings['authorities'] ?? [],
            'adminProfile' => $settings['adminProfile'] ?? null
        ]);
        exit();

    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Data fetch failed: ' . $e->getMessage()]);
    }

} elseif ($method === 'POST') {
    // --- WRITE DATA TO DATABASE ---
    
    if (!isset($input['type']) || !isset($input['data'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid payload']);
        exit();
    }

    $type = $input['type'];
    $data = $input['data'];

    $pdo->beginTransaction();

    try {
        if ($type === 'companies') {
            // Full Sync Strategy: Delete All & Re-Insert
            
            // Disable foreign key checks for mass cleanup
            $pdo->exec("SET FOREIGN_KEY_CHECKS = 0");
            $pdo->exec("TRUNCATE TABLE companies"); 
            $pdo->exec("TRUNCATE TABLE services"); 
            $pdo->exec("TRUNCATE TABLE service_items"); 
            $pdo->exec("TRUNCATE TABLE employees"); 
            $pdo->exec("TRUNCATE TABLE employee_documents");
            $pdo->exec("TRUNCATE TABLE violations");
            $pdo->exec("TRUNCATE TABLE appointments");
            $pdo->exec("TRUNCATE TABLE invoices");
            $pdo->exec("SET FOREIGN_KEY_CHECKS = 1");

            $stmtComp = $pdo->prepare("INSERT INTO companies (id, name, owner_name, mobile_number, email, username, password, activities) VALUES (:id, :name, :owner, :mobile, :email, :user, :pass, :activities)");
            
            $stmtService = $pdo->prepare("INSERT INTO services (id, company_id, name, category, start_date, end_date, due_date, status, logo, doc_url) VALUES (:id, :cid, :name, :cat, :start, :end, :due, :status, :logo, :doc)");
            
            $stmtItem = $pdo->prepare("INSERT INTO service_items (id, service_id, name, start_date, end_date, status, doc_url) VALUES (:id, :sid, :name, :start, :end, :status, :doc)");

            $stmtEmp = $pdo->prepare("INSERT INTO employees (id, company_id, name, job_title, nationality, salary) VALUES (:id, :cid, :name, :job, :nat, :sal)");
             
            $stmtDoc = $pdo->prepare("INSERT INTO employee_documents (id, employee_id, name, type, number, start_date, end_date, doc_url) VALUES (:id, :eid, :name, :type, :num, :start, :end, :doc)");

            $stmtVio = $pdo->prepare("INSERT INTO violations (id, company_id, authority, violation_number, violation_clause, amount, date, objection_start_date, objection_end_date, notes, attachment_json) VALUES (:id, :cid, :auth, :num, :clause, :amt, :date, :ostart, :oend, :notes, :att)");

            $stmtApt = $pdo->prepare("INSERT INTO appointments (id, company_id, title, date, time, notes, status, created_by) VALUES (:id, :cid, :title, :date, :time, :notes, :status, :creator)");
            
            $stmtInv = $pdo->prepare("INSERT INTO invoices (id, company_id, invoice_number, amount, penalty_amount, issue_date, due_date, status) VALUES (:id, :cid, :num, :amt, :pen, :issue, :due, :status)");


            foreach ($data as $comp) {
                $activitiesJson = json_encode($comp['activities'] ?? []);
                $stmtComp->execute([
                    ':id' => $comp['id'],
                    ':name' => $comp['name'],
                    ':owner' => $comp['ownerName'],
                    ':mobile' => $comp['mobileNumber'],
                    ':email' => $comp['email'] ?? '',
                    ':user' => $comp['username'],
                    ':pass' => $comp['password'],
                    ':activities' => $activitiesJson
                ]);

                if (!empty($comp['services'])) {
                    foreach ($comp['services'] as $srv) {
                        $stmtService->execute([
                            ':id' => $srv['id'],
                            ':cid' => $comp['id'],
                            ':name' => $srv['name'],
                            ':cat' => $srv['category'],
                            ':start' => $srv['startDate'] ?? null,
                            ':end' => $srv['endDate'] ?? null,
                            ':due' => $srv['dueDate'] ?? null,
                            ':status' => 'active',
                            ':logo' => $srv['logo'] ?? null,
                            ':doc' => $srv['document']['url'] ?? null
                        ]);

                        if (!empty($srv['items'])) {
                            foreach ($srv['items'] as $item) {
                                $stmtItem->execute([
                                    ':id' => $item['id'],
                                    ':sid' => $srv['id'],
                                    ':name' => $item['name'],
                                    ':start' => $item['startDate'],
                                    ':end' => $item['endDate'],
                                    ':status' => $item['status'],
                                    ':doc' => $item['document']['url'] ?? null
                                ]);
                            }
                        }
                    }
                }

                if (!empty($comp['employees'])) {
                    foreach ($comp['employees'] as $emp) {
                        $stmtEmp->execute([
                            ':id' => $emp['id'],
                            ':cid' => $comp['id'],
                            ':name' => $emp['name'],
                            ':job' => $emp['jobTitle'],
                            ':nat' => $emp['nationality'],
                            ':sal' => $emp['salaryAmount'] ?? 0
                        ]);

                        if (!empty($emp['documents'])) {
                            foreach ($emp['documents'] as $doc) {
                                $stmtDoc->execute([
                                    ':id' => $doc['id'],
                                    ':eid' => $emp['id'],
                                    ':name' => $doc['name'],
                                    ':type' => $doc['type'],
                                    ':num' => $doc['number'] ?? null,
                                    ':start' => $doc['startDate'] ?? null,
                                    ':end' => $doc['endDate'],
                                    ':doc' => $doc['document']['url'] ?? null
                                ]);
                            }
                        }
                    }
                }
                
                if (!empty($comp['violations'])) {
                    foreach ($comp['violations'] as $vio) {
                        $stmtVio->execute([
                            ':id' => $vio['id'],
                            ':cid' => $comp['id'],
                            ':auth' => $vio['authority'],
                            ':num' => $vio['violationNumber'],
                            ':clause' => $vio['violationClause'] ?? '',
                            ':amt' => $vio['amount'] ?? 0,
                            ':date' => $vio['date'],
                            ':ostart' => $vio['objectionStartDate'],
                            ':oend' => $vio['objectionEndDate'],
                            ':notes' => $vio['notes'] ?? '',
                            ':att' => isset($vio['attachment']) ? json_encode($vio['attachment']) : null
                        ]);
                    }
                }

                if (!empty($comp['appointments'])) {
                    foreach ($comp['appointments'] as $apt) {
                        $stmtApt->execute([
                            ':id' => $apt['id'],
                            ':cid' => $comp['id'],
                            ':title' => $apt['title'],
                            ':date' => $apt['date'],
                            ':time' => $apt['time'],
                            ':notes' => $apt['notes'] ?? '',
                            ':status' => $apt['status'] ?? 'pending',
                            ':creator' => $apt['createdBy'] ?? 'admin'
                        ]);
                    }
                }
                
                if (!empty($comp['invoices'])) {
                    foreach ($comp['invoices'] as $inv) {
                        $stmtInv->execute([
                            ':id' => $inv['id'],
                            ':cid' => $comp['id'],
                            ':num' => $inv['invoiceNumber'],
                            ':amt' => $inv['amount'] ?? 0,
                            ':pen' => $inv['penaltyAmount'] ?? 0,
                            ':issue' => $inv['issueDate'],
                            ':due' => $inv['dueDate'],
                            ':status' => $inv['status'] ?? 'unpaid'
                        ]);
                    }
                }
            }

        } elseif ($type === 'tasks') {
            $pdo->exec("TRUNCATE TABLE tasks");
            $stmt = $pdo->prepare("INSERT INTO tasks (id, title, description, due_date, priority, status, company_id, full_name, id_number) VALUES (:id, :title, :desc, :due, :prio, :stat, :cid, :fname, :idn)");
            foreach ($data as $task) {
                $stmt->execute([
                    ':id' => $task['id'],
                    ':title' => $task['title'],
                    ':desc' => $task['description'],
                    ':due' => $task['dueDate'],
                    ':prio' => $task['priority'],
                    ':stat' => $task['status'],
                    ':cid' => $task['companyId'] ?? null,
                    ':fname' => $task['fullName'] ?? null,
                    ':idn' => $task['idNumber'] ?? null
                ]);
            }

        } elseif ($type === 'platforms') {
            $pdo->exec("TRUNCATE TABLE gov_platforms");
            $stmt = $pdo->prepare("INSERT INTO gov_platforms (id, name, url, description) VALUES (:id, :name, :url, :desc)");
            foreach ($data as $p) {
                $stmt->execute([':id' => $p['id'], ':name' => $p['name'], ':url' => $p['url'], ':desc' => $p['description'] ?? '']);
            }

        } elseif (in_array($type, ['nationalities', 'categories', 'activities', 'authorities', 'adminProfile'])) {
            // Upsert Settings
            $stmt = $pdo->prepare("INSERT INTO settings (key_name, value) VALUES (:key, :val) ON DUPLICATE KEY UPDATE value = :val");
            $stmt->execute([':key' => $type, ':val' => json_encode($data)]);
        }

        $pdo->commit();
        echo json_encode(['success' => true]);

    } catch (Exception $e) {
        $pdo->rollBack();
        http_response_code(500);
        echo json_encode(['error' => 'Sync failed: ' . $e->getMessage()]);
    }
}
?>
