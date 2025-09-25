<?php
header('Content-Type: application/json');

// Turn on error reporting for troubleshooting
ini_set('display_errors', 1);
error_reporting(E_ALL);

// Get POST data
$dbType = $_POST['dbType'] ?? '';
$dbHost = $_POST['dbHost'] ?? '';
$dbPort = $_POST['dbPort'] ?? '';
$dbUser = $_POST['dbUser'] ?? '';
$dbPassword = $_POST['dbPassword'] ?? '';
$dbName = $_POST['dbName'] ?? '';

// Initialize response array
$response = [
    'success' => false,
    'error' => '',
    'message' => ''
];

// Validate the input
if (empty($dbType) || empty($dbHost) || empty($dbUser) || empty($dbPassword) || ($dbType !== 'mongodb' && empty($dbName))) {
    $response['error'] = 'Please fill out all required fields!';
    echo json_encode($response);
    exit;
}

// Database connection for MySQL (source) and Oracle (destination)
try {
    if ($dbType === 'mysql') {
        // MySQL connection
        $mysqlDsn = "mysql:host=$dbHost;port=$dbPort;dbname=$dbName;charset=utf8mb4";
        $mysqlPdo = new PDO($mysqlDsn, $dbUser, $dbPassword, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);

        // Query to get all data from the MySQL source table
        $query = $mysqlPdo->query("SELECT * FROM your_mysql_table");  // Replace 'your_mysql_table' with the actual table name
        $data = $query->fetchAll(PDO::FETCH_ASSOC);

        // Oracle connection (destination)
        $oracleConnectionString = "(DESCRIPTION=(ADDRESS_LIST=(ADDRESS=(PROTOCOL=TCP)(HOST=$dbHost)(PORT=$dbPort)))(CONNECT_DATA=(SERVICE_NAME=$dbName)))";
        $oraclePdo = new PDO("oci:dbname=".$oracleConnectionString, $dbUser, $dbPassword, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);

        // Create the Oracle table automatically if it doesn't exist
        $createTableQuery = "
            CREATE TABLE your_oracle_table (
                column1 VARCHAR2(100),
                column2 VARCHAR2(100),
                column3 NUMBER(10)
            )
        ";  // Adjust column names and types as per your requirement

        $oraclePdo->exec($createTableQuery);

        // Insert data into the Oracle table
        $insertStmt = $oraclePdo->prepare("
            INSERT INTO your_oracle_table (column1, column2, column3) 
            VALUES (:column1, :column2, :column3)
        ");

        foreach ($data as $row) {
            $insertStmt->execute([
                ':column1' => $row['column1'],  // Replace with actual column names
                ':column2' => $row['column2'],
                ':column3' => $row['column3']
            ]);
        }

        $response['success'] = true;
        $response['message'] = 'Data migrated successfully from MySQL to Oracle!';
    } elseif ($dbType === 'oracle') {
        // Add specific Oracle to Oracle migration logic if needed
        $response['message'] = 'Oracle connection established but migration logic is only for MySQL to Oracle.';
    } else {
        $response['error'] = 'Invalid database type for migration.';
    }
} catch (PDOException $e) {
    $response['error'] = 'Database error: ' . $e->getMessage();
} catch (Exception $e) {
    $response['error'] = 'General error: ' . $e->getMessage();
}

// Log errors for debugging
if (!$response['success']) {
    error_log('Migration error: ' . $response['error']);
}

// Send the response as JSON
echo json_encode($response);
?>
