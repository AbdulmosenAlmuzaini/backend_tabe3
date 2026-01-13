<?php
class AuthMiddleware {
    private $jwt;

    public function __construct() {
        $this->jwt = new JwtHandler();
    }

    public function validateToken() {
        $headers = getallheaders();
        $authHeader = null;

        // Try to find Authorization header (Case Insensitive)
        foreach ($headers as $key => $value) {
            if (strtolower($key) === 'authorization') {
                $authHeader = $value;
                break;
            }
        }

        if (!$authHeader) {
            $this->sendUnauthorized('Authorization Header Not Found');
        }

        if (preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
            $data = $this->jwt->validateToken($matches[1]);
            if ($data) {
                return $data; // Token is valid, return payload (user data)
            } else {
                $this->sendUnauthorized('Invalid or Expired Token');
            }
        } else {
            $this->sendUnauthorized('Invalid Token Format');
        }
    }

    private function sendUnauthorized($message) {
        http_response_code(401);
        echo json_encode(['error' => 'Unauthorized', 'message' => $message]);
        exit();
    }
}
?>
