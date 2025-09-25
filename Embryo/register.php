<?php
session_start();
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
        $_SESSION['register'] = "failed";
        header("Location: register_form.php");
        exit();
    }

    if($result['msg'] == 'Registration Success') {
        $_SESSION['register'] = "success";
        header("Location: register_form.php");
        exit();
    }
    elseif ($result['msg'] == 'Face not detected or Already Registered.')
    {
        $_SESSION['register'] = "failed";
        header("Location: register_form.php");
        exit();
    }
    elseif ($result['msg'] == 'Invalid user')
    {
        $_SESSION['register'] = "failed";
        header("Location: register_form.php");
        exit();
    }
    elseif ($result['msg'] == 'Face Not Detected.')
    {
        $_SESSION['register'] = "failed";
        header("Location: register_form.php");
        exit();
    }
    elseif ($result['msg'] == 'Maximum time registered')
    {
        $_SESSION['register'] = "failed";
        header("Location: register_form.php");
        exit();
    }
    else {
        $_SESSION['register'] = "failed";
        header("Location: register_form.php");
        exit();
    }
}

