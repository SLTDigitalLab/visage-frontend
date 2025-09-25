<?php
date_default_timezone_set('Asia/Colombo');
// Replace these with your actual database credentials
$host = 'localhost';
$username = 'admin';
$password = 'admin4321';
$database = 'slt-face';

// Get values from the AJAX request
$user = $_POST['user'];

// Create a connection to the database
$conn = new mysqli($host, $username, $password, $database);

// Check the connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

try {
    $md = date("m-d");
    $now = date("Y-m-d H:i:s");

    $query = "UPDATE `in_out_data` SET `out_time`='$now',`m-d`='$md' WHERE `user`='$user'";
    $result = $conn->query($query);
    print_r($result);
    // Check for errors in the query execution
    if (!$result) {
        throw new Exception("Error updating data: " . $conn->error);
    }

    // Return the number of affected rows
    echo json_encode(['affectedRows' => $conn->affected_rows, 'user' => $user]);
} catch (Exception $e) {
    // Handle exceptions
    echo json_encode(['error' => $e->getMessage()]);
} finally {
    // Close the database connection
    $conn->close();
}
?>

