<!DOCTYPE html>
<html>

<head>
    <title>Face Verification Result</title>
    <link rel="shortcut icon" href="../assets/images/logo.png" type="image/x-icon">
    <style>
        html, body {
            height: 100%;
            font-family: 'Roboto', sans-serif;
            margin: 0;
            padding: 0;
        }

        .full-page {
            min-height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .container {
            max-width: 800px;
            margin: 0 auto;
            text-align: center;
        }

        .verified-user,
        .error {
            text-align: center;
            background: rgba(255, 255, 255, 0.9);
            padding: 20px;
            border-radius: 5px;
            box-shadow: 0 0 10px rgba(0, 0, 0, 0.2);
            margin-bottom: 20px;
        }

        .verified-user img,
        .error img {
            width: 200px;
            margin-bottom: 10px;
        }
    </style>
</head>

<body>

<div class="full-page">

    <div class="container">
        <h1>Face Verification Result</h1>

<?php

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $nic = $_POST["nic"];
    $capturedImage = $_POST["capturedImage"];

    // Decode the data URL and save the image
    list($type, $data) = explode(';', $capturedImage);
    list(, $data)      = explode(',', $data);
    $imageData = base64_decode($data);



    // Your API endpoint
    $apiEndpoint = "https://ientrada.raccoon-ai.io/api/register_face";

    // Set headers for the API request
    $headers = [
        "api: abcd",
        "user: slt",
        "nic: " . $nic
    ];

    

    // Prepare the cURL request
    $ch = curl_init($apiEndpoint);
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    curl_setopt($ch, CURLOPT_POST, 1);
    curl_setopt($ch, CURLOPT_POSTFIELDS, [
        "image" => new CURLFile($capturedImage, 'image/png')
    ]);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

    // Disable SSL certificate verification (temporary solution)
    //curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);

    // Execute the cURL request
    $response = curl_exec($ch);
    // Close cURL session
    curl_close($ch);

    // Handle the API response
    $result = json_decode($response, true);
    //print_r($result);
    if (curl_errno($ch)) {
        echo 'Curl error: ' . curl_error($ch);
    }

    if($result['msg'] == 'Registration Success') {

        echo '<div class="verified-user">';
        echo '<img src="../../img/1.gif" alt="Success">';
        echo '<h2>User Registration Success.</h2>';
        echo '<p>Processing Time - ' . $result['Processing Time'] . '</p>';
        echo '</div>';
        // Output JavaScript redirect code
        echo '<script type="text/javascript">

            setTimeout(function() {
              window.location.href = "index.html"; 
            }, 400000);
            
            </script>';

    }
    elseif ($result['msg'] == 'Face not detected or Already Registered.')
    {

        echo '<div class="verified-user">';
        echo '<img src="../../img/2.gif" alt="Failed">';
        echo '<h2>Face not detected or Already Registered.</h2>';
        echo '<p>Processing Time - ' . $result['Processing Time'] . '</p>';
        echo '</div>';
        // Output JavaScript redirect code
        echo '<script type="text/javascript">

            setTimeout(function() {
              window.location.href = "index.html"; 
            }, 400000);
            
            </script>';

    }
    elseif ($result['msg'] == 'Invalid user')
    {

        echo '<div class="verified-user">';
        echo '<img src="../../img/2.gif" alt="Failed.">';
        echo '<h2>Wrong API key or username.</h2>';
        echo '<p>Processing Time - ' . $result['Processing Time'] . '</p>';
        echo '</div>';
        // Output JavaScript redirect code
        echo '<script type="text/javascript">

            setTimeout(function() {
              window.location.href = "index.html"; 
            }, 400000);
            
            </script>';

    }
    elseif ($result['msg'] == 'Face Not Detected.')
    {

        echo '<div class="verified-user">';
        echo '<img src="../../img/2.gif" alt="Failed.">';
        echo '<h2>Face not detected or face not clear.</h2>';
        echo '<p>Processing Time - ' . $result['Processing Time'] . '</p>';
        echo '</div>';
        // Output JavaScript redirect code
        echo '<script type="text/javascript">

            setTimeout(function() {
              window.location.href = "index.html"; 
            }, 400000);
            
            </script>';

    }
    elseif ($result['msg'] == 'Maximum time registered')
    {

        echo '<div class="verified-user">';
        echo '<img src="../../img/2.gif" alt="Failed.">';
        echo '<h2>This user is Maximum time registered.</h2>';
        echo '<p>Processing Time - ' . $result['Processing Time'] . '</p>';
        echo '</div>';
        // Output JavaScript redirect code
        echo '<script type="text/javascript">

            setTimeout(function() {
              window.location.href = "index.html"; 
            }, 400000);
            
            </script>';

    }
    else {
        echo '<div class="verified-user">';
        echo '<img src="../../img/2.gif" alt="Success">';
	echo '<p>Registration Failed. Server Error.</p>';
        echo '</div>';
        // Output JavaScript redirect code
        echo '<script type="text/javascript">

            setTimeout(function() {
              window.location.href = "verify.html"; 
            }, 400000);
            
            </script>';

    }
}

