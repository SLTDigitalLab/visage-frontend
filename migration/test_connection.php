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
$action = $_POST['action'] ?? '';
$dbSid = $_POST['dbSid'] ?? '';

$sqldbHost = "localhost";
$sqldbPort = "3306";
$sqldbUser = "root";
$sqldbPassword = "Intern!2024";



// Initialize response array
$response = [
    'success' => false,
    'error' => '',
    'message' => ''
];

// Validate the input
// if (!$dbType || !$dbHost  ||  !$dbName ||!$dbport) {
//     $response['error'] = 'Please fill out all required fields!';
//     echo json_encode($response);
//     exit;
// }
// MySQL connection
$dsn = "mysql:host=$sqldbHost;port=$sqldbPort;dbname=$dbName;charset=utf8mb4";
try {
    $pdo = new PDO($dsn, $sqldbUser, $sqldbPassword, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
    ]);
    $response['success'] = true;
    $response['message'] = 'MySQL connection successful!';
} catch (PDOException $e) {
    $response['error'] = 'MySQL connection failed: ' . $e->getMessage();
}
// Switch based on database type
switch ($dbType) {
    case 'mysql':
            // Target MySQL connection
            $dsn = "mysql:host=$dbHost;port=$dbPort;dbname=$dbName;charset=utf8mb4";
            try {
                $pdoTarget = new PDO($dsn, $dbUser, $dbPassword, [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
                ]);
                $response['success'] = true;
                $response['message'] = 'MySQL connection successful!';
    
                if ($action) {
                    // MySQL to MySQL migration logic
                    try {
                        $tables = $pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
                        foreach ($tables as $table) {
                            $query = $pdo->query("SELECT * FROM `$table`");
                            $rows = $query->fetchAll(PDO::FETCH_ASSOC);
    
                            if (!empty($rows)) {
                                $columns = array_keys($rows[0]);
                                $insertSql = "INSERT INTO `$table` (" . implode(', ', $columns) . ") VALUES (" . implode(', ', array_fill(0, count($columns), '?')) . ")";
                                $insertStmt = $pdoTarget->prepare($insertSql);
                                foreach ($rows as $row) {
                                    $insertStmt->execute(array_values($row));
                                }
                                $response['message'] .= "Successfully migrated table '$table' to MySQL. ";
                            }
                        }
                        $response['success'] = true;
                    } catch (Exception $e) {
                        $response['error'] = 'Error migrating data: ' . $e->getMessage();
                    }
                }
            } catch (PDOException $e) {
                $response['error'] = 'Target MySQL connection failed: ' . $e->getMessage();
            }
            break;


    case 'oracle':
        // Oracle connection (using OCI8 or PDO_OCI)
        
        $connection_string = "(DESCRIPTION=(ADDRESS_LIST=(ADDRESS=(PROTOCOL=TCP)(HOST=$dbHost)(PORT=$dbPort)))(CONNECT_DATA=(SERVICE_NAME=$dbSid)))";

        try {
            $pdo_oracle = new PDO("oci:dbname=" . $connection_string, $dbUser, $dbPassword, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            ]);
            $response['success'] = true;
            $response['message'] = "Oracle connection successful! ";

            if ($action ) {
              
                try {
                    // Get the list of tables in the MySQL database
                    $tables = $pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
        
                    foreach ($tables as $table) {
                        // Fetch all rows from the MySQL table
                        $query = $pdo->query("SELECT * FROM $table");
                        $rows = $query->fetchAll(PDO::FETCH_ASSOC);
        
                        if (!empty($rows)) {
                            // Check if the table exists in Oracle
                            $checkTableStmt = $pdo_oracle->prepare("SELECT table_name FROM user_tables WHERE table_name = UPPER(:tableName)");
                            $checkTableStmt->bindParam(':tableName', $table);
                            $checkTableStmt->execute();
                            $oracleTableExists = $checkTableStmt->fetch(PDO::FETCH_ASSOC);
        
                            if (!$oracleTableExists) {
                                // Create the Oracle table
                                $createTableSql = "CREATE TABLE $table (";
                                $columns = array_keys($rows[0]);
                                foreach ($columns as $column) {
                                    $createTableSql .= "$column VARCHAR2(4000),"; // Adjust data types as needed
                                }
                                $createTableSql = rtrim($createTableSql, ',') . ")";
                                $pdo_oracle->exec($createTableSql);
                            }
        
                            // Prepare Oracle insert statement
                            $columns = array_keys($rows[0]);
                            $insertSql = "INSERT INTO $table (" . implode(', ', $columns) . ") VALUES (" . implode(', ', array_fill(0, count($columns), '?')) . ")";
                            $insertStmt = $pdo_oracle->prepare($insertSql);
        
                            foreach ($rows as $row) {
                                $insertStmt->execute(array_values($row)); // Insert each row
                            }
        
                            $response['message'] .= "Successfully migrated table '$table' into Oracle. ";
                        } else {
                            $response['message'] .= "No data found in table '$table'. ";
                        }
                    }
        
                    $response['success'] = true;
                } catch (Exception $e) {
                    $response['error'] = 'Error migrating data: ' . $e->getMessage();
                }
            }
        } catch (PDOException $e) {
            $response['error'] = 'Oracle connection failed: ' . $e->getMessage();
            error_log('Oracle connection error: ' . $e->getMessage()); // Logs error for debugging
        }
        
        
        break;

    case 'mongodb':
        // MongoDB connection

        try {

            require 'vendor/autoload.php';
            $client = new MongoDB\Client("mongodb://$dbHost:$dbPort");
            $db = $client->$dbName;  // Select the database
            $response['success'] = true;
            $response['message'] = 'MongoDB connection successful!';
            if ($action === 'dumpData') {
                try {
                    // Get the list of tables in the MySQL database
                    $tables = $pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);

                    foreach ($tables as $table) {
                        // Fetch all rows from the MySQL table
                        $query = $pdo->query("SELECT * FROM `$table`");
                        $rows = $query->fetchAll(PDO::FETCH_ASSOC);

                        // Insert rows into MongoDB collection
                        if (!empty($rows)) {
                            $collection = $db->$table; // Create or select a MongoDB collection with the same name as the MySQL table
                            $collection->insertMany($rows); // Insert all rows into the collection

                            $response['message'] .= "Successfully migrated table '$table' into MongoDB. ";
                        } else {
                            $response['message'] .= "No data found in table '$table'. ";
                        }
                    }

                    $response['success'] = true;
                } catch (Exception $e) {
                    $response['error'] = 'Error migrating data: ' . $e->getMessage();
                }
            }
        } catch (Exception $e) {
            $response['error'] = 'MongoDB connection failed: ' . $e->getMessage();
        }
}

// Log errors for debugging
if (!$response['success']) {
    error_log('Database connection error: ' . $response['error']);
}

// Send the response as JSON
echo json_encode($response);
