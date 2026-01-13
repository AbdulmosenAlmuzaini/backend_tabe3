<?php
class AuthController {
    private $jwt;

    public function __construct() {
        $this->jwt = new JwtHandler();
    }

    public function login() {
        $input = json_decode(file_get_contents('php://input'), true);
        
        // Basic hardcoded check for demonstration (Replace with DB check if needed)
        // Matching the frontend DEFAULT_ADMIN constants if possible, or new secure ones.
        // For now, valid credentials from existing config logic.
        
        $validUser = 'admin'; // Should match VITE_ADMIN_USERNAME
        $validPass = 'admin'; // Should match VITE_ADMIN_PASSWORD
        
        if (isset($input['username']) && isset($input['password'])) {
            if ($input['username'] === $validUser && $input['password'] === $validPass) {
                
                $payload = [
                    'sub' => '1', // User ID
                    'name' => 'Admin',
                    'role' => 'admin'
                ];

                $token = $this->jwt->generateToken($payload);

                echo json_encode([
                    'success' => true,
                    'token' => $token,
                    'user' => [
                        'username' => $validUser,
                        'email' => 'admin@tabe.sa',
                        'role' => 'admin'
                    ]
                ]);
                return;
            }
        }

        http_response_code(401);
        echo json_encode(['success' => false, 'error' => 'Invalid Credentials']);
    }
}
?>
