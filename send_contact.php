<?php
/**
 * EMMAU Constructora - Contact Form Handler
 * Native PHP version (No external providers)
 */

header('Content-Type: application/json');

// Allowed domains (Update with your real domain after deployment)
// header("Access-Control-Allow-Origin: https://vuestramarca.com");

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    // Get JSON input
    $inputJSON = file_get_contents('php://input');
    $input = json_decode($inputJSON, TRUE);

    // Check if JSON decoding failed
    if ($input === null && json_last_error() !== JSON_ERROR_NONE) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Error al procesar los datos del formulario."]);
        exit;
    }

    // Form fields
    $name    = isset($input["name"]) ? strip_tags(trim($input["name"])) : "";
    $email   = isset($input["email"]) ? filter_var(trim($input["email"]), FILTER_SANITIZE_EMAIL) : "";
    $phone   = isset($input["phone"]) ? strip_tags(trim($input["phone"])) : "";
    $message = isset($input["message"]) ? strip_tags(trim($input["message"])) : "";

    // Validation
    if (empty($name) || empty($message) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Por favor completa todos los campos requeridos correctamente."]);
        exit;
    }

    // Email configuration
    $recipient = "info@emmauconstructora.com.mx, laurapatriciacordova@hotmail.com, ing.castro.95@gmail.com";
    $subject   = "Nuevo Contacto de Web (PHP): $name";

    // Email content
    $email_content = "Has recibido un nuevo mensaje de tu sitio web.\n\n";
    $email_content .= "Nombre: $name\n";
    $email_content .= "Correo: $email\n";
    $email_content .= "Teléfono: $phone\n\n";
    $email_content .= "Mensaje:\n$message\n";

    // Email headers
    $email_headers = "From: Web EMMAU <info@emmauconstructora.com.mx>\r\n";
    $email_headers .= "Reply-To: $name <$email>\r\n";
    $email_headers .= "MIME-Version: 1.0\r\n";
    $email_headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
    $email_headers .= "X-Mailer: PHP/" . phpversion();

    // Send email
    if (mail($recipient, $subject, $email_content, $email_headers)) {
        http_response_code(200);
        echo json_encode(["status" => "success", "message" => "¡Mensaje enviado con éxito!"]);
    } else {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Error del servidor al enviar el correo. Por favor intenta de nuevo más tarde."]);
    }

} else {
    http_response_code(403);
    echo json_encode(["status" => "error", "message" => "Acceso no permitido."]);
}
?>
