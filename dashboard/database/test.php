<!DOCTYPE html>
<html>

<head>
    <title>Insert Page page</title>
</head>

<body>
    <center>
        <?php

        // servername => localhost
        // username => root
        // password => empty
        // database name => staff
        $conn = mysqli_connect("localhost", "root", "", "form");
        
        // Check connection
        if($conn === false){
            die("ERROR: Could not connect. " 
                . mysqli_connect_error());
        }
        
        // Taking all 5 values from the form data(input)
        $db_url = $_POST['db_url'];
        $db_port = $_POST['db_port'];
        $db_service = $_POST['db_service'];
        $db_user = $_POST['db_user'];
        $db_password = $_POST['db_password'];

        // Performing insert query execution
        // here our table name is college
        $sql = "INSERT INTO test  VALUES ('$db_url', 
            '$db_port','$db_service','$db_user','$db_password')";
        
        if(mysqli_query($conn, $sql)){
            echo "<h3>data stored in a database successfully." 
                . " Please browse your localhost php my admin" 
                . " to view the updated data</h3>"; 

            echo nl2br("\n$db_url\n $db_port\n "
                . "$db_service\n $db_user\n $db_password");
        } else{
            echo "ERROR: Hush! Sorry $sql. " 
                . mysqli_error($conn);
        }
        
        // Close connection
        mysqli_close($conn);
        ?>
    </center>
</body>

</html>