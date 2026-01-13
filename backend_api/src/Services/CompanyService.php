<?php
class CompanyService {
    private $model;

    public function __construct() {
        $this->model = new CompanyModel();
    }

    public function getAllData() {
        $companies = $this->model->getAllCompanies();
        $result = [];

        foreach ($companies as $comp) {
            $compId = $comp['id'];

            // 1. Fetch Relations
            $services = $this->model->getCompanyServices($compId);
            foreach ($services as &$srv) {
                // Populate nested items
                $items = $this->model->getServiceItems($srv['id']);
                
                // Map Items (SubItem[])
                $srv['items'] = array_map(function($item) {
                     // Transform raw DB item to Frontend SubItem
                     return [
                         'id' => $item['id'],
                         'name' => $item['name'],
                         'startDate' => $item['start_date'],
                         'endDate' => $item['end_date'],
                         'status' => $item['status'],
                         'document' => !empty($item['doc_url']) ? [
                             'name' => 'Attachment',
                             'type' => 'unknown', // or infer from url
                             'url' => $item['doc_url'], 
                             'dateAdded' => $item['start_date'] // Fallback
                         ] : null
                     ];
                }, $items);

                // Map Service Document
                if (!empty($srv['doc_url'])) {
                    $srv['document'] = [
                        'name' => 'Service Document',
                        'type' => 'application/pdf',
                        'url' => $srv['doc_url'],
                        'dateAdded' => $srv['start_date'] ?? date('Y-m-d')
                    ];
                }
            }

            $employees = $this->model->getCompanyEmployees($compId);
            foreach ($employees as &$emp) {
                // Documents
                $docs = $this->model->getEmployeeDocuments($emp['id']);
                $emp['documents'] = array_map(function($doc) {
                    return [
                        'id' => $doc['id'],
                        'name' => $doc['name'],
                        'type' => $doc['type'],
                        'number' => $doc['number'],
                        'startDate' => $doc['start_date'],
                        'endDate' => $doc['end_date'],
                        'document' => !empty($doc['doc_url']) ? [
                             'name' => $doc['name'],
                             'type' => 'unknown',
                             'url' => $doc['doc_url'],
                             'dateAdded' => $doc['start_date'] ?? date('Y-m-d')
                        ] : null
                    ];
                }, $docs);
            }

            $violations = $this->model->getCompanyViolations($compId);
            // Handle JSON Attachment parsing if stored as JSON string
            foreach ($violations as &$vio) {
                if (!empty($vio['attachment_json'])) {
                    $vio['attachment'] = json_decode($vio['attachment_json'], true);
                }
            }

            $appointments = $this->model->getCompanyAppointments($compId);
            $invoices = $this->model->getCompanyInvoices($compId);

            // 2. Construct Full Object with Keys Matching DB Columns first
            $comp['services'] = $services;
            $comp['employees'] = $employees;
            $comp['violations'] = $violations;
            $comp['appointments'] = $appointments;
            $comp['invoices'] = $invoices;
            $comp['activities'] = json_decode($comp['activities'] ?? '[]', true);

            // 3. APPLY ADAPTER (Snake -> Camel)
            // This magically converts 'owner_name' -> 'ownerName', 'job_title' -> 'jobTitle', etc.
            $result[] = ResponseAdapter::adapt($comp);
        }

        return $result;
    }

    public function createCompany($input) {
        // 1. Generate ID if not present
        if (empty($input['id'])) {
            $input['id'] = (string) (time() * 1000); // Simple ID generation
        }

        // 2. Persist
        // TODO: Password Hashing (Phase 3 task, but good to note)
        // $input['password'] = password_hash($input['password'], PASSWORD_DEFAULT);

        return $this->model->create($input);
    }

    public function createService($input) {
        $data = [
            'id' => $input['id'] ?? (string)(time() * 1000 + rand(1,999)),
            'companyId' => $input['companyId'],
            'name' => $input['name'],
            'category' => $input['category'] ?? 'Other',
            'startDate' => $input['startDate'] ?? null,
            'endDate' => $input['endDate'] ?? null,
            'dueDate' => $input['dueDate'] ?? null,
            'status' => $input['status'] ?? 'active',
            'logo' => $input['logo'] ?? null,
            'docUrl' => $input['docUrl'] ?? null
        ];
        return $this->model->createService($data);
    }
}
?>
