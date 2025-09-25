<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// Check if POST request is made and required fields are set
if ($_SERVER['REQUEST_METHOD'] == 'POST' && isset($_POST['email']) && isset($_FILES['pdf'])) {
    $email = $_POST['email'];
    $pdfFile = $_FILES['pdf'];

    // Validate email
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo json_encode(['success' => false, 'message' => 'Invalid email address.']);
        exit;
    }

    // Move uploaded PDF to a temporary directory
    $uploadDir = 'uploads/';
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0777, true); // Create the upload directory if it doesn't exist
    }

    $filePath = $uploadDir . basename($pdfFile['name']);
    if (!move_uploaded_file($pdfFile['tmp_name'], $filePath)) {
        echo json_encode(['success' => false, 'message' => 'Failed to save PDF file.']);
        exit;
    }

    // Prepare email with PDF attachment
    $to = $email;
    $subject = 'Attendance Records PDF';
    $message = 'Please find attached attendance records PDF.';
    $headers = 'From: no-reply@visage.sltdigitallab.lk';

    // Use PHPMailer for attachments (preferred method over mail() for attachments)
    // Install PHPMailer using composer: composer require phpmailer/phpmailer
    require 'vendor/autoload.php';

    $mail = new PHPMailer\PHPMailer\PHPMailer();
    $mail->isSMTP();
    $mail->Host = 'smtp.gmail.com'; // Set SMTP server
    $mail->SMTPAuth = true;
    $mail->Username = 'ajaska2000@gmail.com'; // SMTP username
    $mail->Password = 'drka hgbq jksi omgv';   // SMTP password
    $mail->SMTPSecure = PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port = 587;

    $mail->setFrom('no-reply@visage.sltdigitallab.lk', 'Visage System');
    $mail->addAddress($to);
    $mail->Subject = $subject;
    $mail->Body = $message;
    $mail->addAttachment($filePath); // Attach the uploaded PDF file

    if ($mail->send()) {
        echo json_encode(['success' => true, 'message' => 'Email sent successfully!']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to send email: ' . $mail->ErrorInfo]);
    }

    // Optionally, delete the uploaded file after sending the email
    unlink($filePath);
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid request.']);
}
?>
