// Event listener for database type selection
document.getElementById('dbType').addEventListener('change', function () {
    const dbType = this.value;

    // Hide all fields initially
    document.getElementById('mysqlFields').style.display = 'none';
    document.getElementById('oracleFields').style.display = 'none';
    document.getElementById('mongodbFields').style.display = 'none';

    // Show fields based on selected database type
    if (dbType === 'mysql') {
        document.getElementById('mysqlFields').style.display = 'block';
    } else if (dbType === 'oracle') {
        document.getElementById('oracleFields').style.display = 'block';
    } else if (dbType === 'mongodb') {
        document.getElementById('mongodbFields').style.display = 'block';
    }
});

// Helper function to manage the required attribute


// Event listener for the Test Connection button
document.getElementById('testConnectionBtn').addEventListener('click', function () {
    // Get form values
    const formData = gatherFormData();

    if (!formData) {
        alert('Please fill out all required fields!');
        return;
    }
    // Send an asynchronous request to the server
    fetch('test_connection.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())  // Parse the response as JSON
    .then(data => {
        if (data.success) {
            alert(data.message);  // Display success message
        } else {
            alert('Error: ' + data.message);  // Display error message
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('An error occurred while testing the connection.');
    });
    console.log();
});


document.getElementById('submitBtn').addEventListener('click', function () {
    const formData = gatherFormData();

    // if (!formData) {
    //     alert('Please fill out all required fields!');
    //     return;
    // }
    formData.append('action', 'dumpData');  // Add an action to differentiate between test and dump

    // Send the asynchronous request to dump the MySQL data into MongoDB
    fetch('test_connection.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())  // Parse the response as JSON
    .then(data => {
        if (data.success) {
            alert(data.message);  // Display success message
        } else {
            alert('Error: ' + data.message);  // Display error message
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('An error occurred during data dump.');
    });
});


function gatherFormData() {
    const dbType = document.getElementById('dbType').value;
    let dbHost, dbPort, dbUser, dbPassword, dbName;

    // Get form values based on selected database type
    if (dbType === 'mysql') {
        dbHost = document.getElementById('dbHost').value;
        dbPort = document.getElementById('dbPort').value;
        dbUser = document.getElementById('dbUser').value;
        dbPassword = document.getElementById('dbPassword').value;
        dbName = document.getElementById('dbName').value;
    } else if (dbType === 'oracle') {
        dbHost = document.getElementById('dbHostOracle').value;
        dbPort = document.getElementById('dbPortOracle').value;
        dbUser = document.getElementById('dbUserOracle').value;
        dbPassword = document.getElementById('dbPasswordOracle').value;
        dbSid = document.getElementById('dbSid').value;  // Use SID for Oracle
        dbName =document.getElementById('dbNameOracle').value;
    } else if (dbType === 'mongodb') {
        dbHost = document.getElementById('dbHostMongo').value;
        dbPort = document.getElementById('dbPortMongo').value;
        dbUser = document.getElementById('dbUserMongo').value;
        dbPassword = document.getElementById('dbPasswordMongo').value;
        dbName = document.getElementById('dbNameMongo').value;
    }

    // Validate that required fields are filled
    if (!dbType || !dbHost || !dbPort ) {
        return null;  // Return null if required fields are missing
    }

    // Create a FormData object to send the form data
    const formData = new FormData();
    formData.append('dbType', dbType);
    formData.append('dbHost', dbHost);
    formData.append('dbPort', dbPort);
    formData.append('dbUser', dbUser);
    formData.append('dbPassword', dbPassword);
    formData.append('dbName', dbName);
    formData.append('dbSid', dbSid);

    return formData;
}