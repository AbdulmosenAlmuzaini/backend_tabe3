<?php
class DataController {
    private $companyService;

    public function __construct() {
        $this->companyService = new CompanyService();
    }

    public function getCompanies() {
        try {
            $data = $this->companyService->getAllData();
            echo json_encode(['companies' => $data]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['error' => $e->getMessage()]);
        }
    }
    
    // Stub for sync if needed, though usually handled by legacy api.php logic.
    // For this re-architecture, we'd implement save logic in CompanyService too.
    public function sync() {
         $input = json_decode(file_get_contents('php://input'), true);
         // Implement sync logic here using Models...
         // For now, return success to validate connectivity
         echo json_encode(['success' => true, 'message' => 'Sync logic to be implemented in Phase 5 completely']);
    }

    public function createCompany() {
        $input = json_decode(file_get_contents('php://input'), true);
        if (!$input) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid JSON input']);
            return;
        }

        try {
            // Basic validation
            if (empty($input['name']) || empty($input['username'])) {
                throw new Exception("Name and Username are required");
            }

            $result = $this->companyService->createCompany($input);
            echo json_encode(['success' => true, 'data' => $result]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }
    public function createService() {
        $input = json_decode(file_get_contents('php://input'), true);
        if (!$input || empty($input['companyId'])) {
             http_response_code(400);
             echo json_encode(['success' => false, 'error' => 'Invalid Input: companyId required']);
             return;
        }

        try {
            $result = $this->companyService->createService($input);
            echo json_encode(['success' => true, 'data' => $result]);
        } catch (Exception $e) {
            http_response_code(500);
             echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }

    public function uploadFile() {
        if (!isset($_FILES['file'])) {
             http_response_code(400);
             echo json_encode(['success' => false, 'error' => 'No file uploaded']);
             return;
        }

        $file = $_FILES['file'];
        // Point to public/uploads
        $uploadDir = __DIR__ . '/../../public/uploads/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }

        // Sanitize filename
        $filename = uniqid() . '_' . basename($file['name']);
        $filename = preg_replace('/[^a-zA-Z0-9_\-\.]/', '', $filename);
        
        // Create Absolute URL for local development (Hardcoded for XAMPP default)
        // In production, use $_SERVER['HTTP_HOST']
        $baseUrl = "http://localhost/backend_api/public/uploads/";
        $publicUrl = $baseUrl . $filename;

        if (move_uploaded_file($file['tmp_name'], $targetPath)) {
            echo json_encode(['success' => true, 'url' => $publicUrl]);
        } else {
             http_response_code(500);
             echo json_encode(['success' => false, 'error' => 'Failed to move uploaded file']);
        }
    }
}
?>
