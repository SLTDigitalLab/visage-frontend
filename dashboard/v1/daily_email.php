<?php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

// Include Composer's autoloader
require 'vendor/autoload.php';

// Function to generate PDF dynamically
function generatePDF() {
    $pdf = new \FPDF();
    $pdf->AddPage();

    // Header
    $pdf->SetFont('Arial', 'B', 16);
    $pdf->Cell(0, 10, 'Attendance Records', 0, 1, 'C');
    $pdf->SetFont('Arial', '', 10);
    $currentDate = date('Y-m-d H:i:s');
    $pdf->Cell(0, 10, 'Generated on: ' . $currentDate, 0, 1, 'C');

    // Table headers
    $pdf->SetFont('Arial', 'B', 12);
    $pdf->Cell(20, 10, 'No', 1);
    $pdf->Cell(60, 10, 'Name', 1);
    $pdf->Cell(40, 10, 'Enter/Exit', 1);
    $pdf->Cell(40, 10, 'Time', 1);
    $pdf->Cell(30, 10, 'Location', 1);
    $pdf->Ln();

    // Sample data - Replace this with your database query
    $data = [
        ['John Doe', 'Enter', '08:00', 'Main Gate'],
        ['Jane Smith', 'Exit', '17:00', 'Main Gate'],
    ];

    // Add data to the table
    $pdf->SetFont('Arial', '', 12);
    foreach ($data as $index => $row) {
        $pdf->Cell(20, 10, $index + 1, 1);
        $pdf->Cell(60, 10, $row[0], 1);
        $pdf->Cell(40, 10, $row[1], 1);
        $pdf->Cell(40, 10, $row[2], 1);
        $pdf->Cell(30, 10, $row[3], 1);
        $pdf->Ln();
    }

    // Save PDF to a temporary location
    $filePath = sys_get_temp_dir() . '/attendance_records.pdf';
    $pdf->Output('F', $filePath); // Save as a file
    return $filePath;
}

// Function to send email with PDF attachment
function sendEmail($pdfPath) {
    $recipientEmail = 'waseemanush@gmail.com'; // Change to admin's email
    $senderEmail = 'suhailanusrath@gmail.com'; // Your email address
    $senderPassword = 'RKN!2abbc#';//Your email password
    $subject = 'Daily Attendance Records';
    $body = 'Please find attached the attendance records PDF.';

    try {
        $mail = new PHPMailer(true);
        $mail->isSMTP();
        $mail->Host = 'smtp.gmail.com';
        $mail->SMTPAuth = true;
        $mail->Username = $senderEmail;
        $mail->Password = $senderPassword;
        $mail->SMTPSecure = 'tls';
        $mail->Port = 587;

        // Email metadata
        $mail->setFrom($senderEmail, 'Attendance System');
        $mail->addAddress($recipientEmail);
        $mail->Subject = $subject;
        $mail->Body = $body;

        // Attach PDF
        $mail->addAttachment($pdfPath, 'Attendance_Records.pdf');

        // Send email
        $mail->send();
        echo "Email sent successfully!";
    } catch (Exception $e) {
        echo "Email could not be sent. Error: {$mail->ErrorInfo}";
    } finally {
        // Clean up the temporary file
        if (file_exists($pdfPath)) {
            unlink($pdfPath);
        }
    }
}

// Main script logic
$pdfPath = generatePDF();
sendEmail($pdfPath);
?>