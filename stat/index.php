<?php
$dbname = 'slt-face';
$link = mysqli_connect('localhost', 'admin', 'admin4321', $dbname);

// Check connection
if (!$link) {
    die("Connection failed: " . mysqli_connect_error());
}

$currentDate = date("m-d");

$sql = "SELECT `user`, `in_time`, `out_time` FROM `in_out_data` WHERE `m-d`='$currentDate'";
$result = mysqli_query($link, $sql);
$row = mysqli_fetch_all($result);
$json = json_encode($row);



?>

<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">

    <title>Face API | The Embryo</title>

    <link rel="stylesheet" href="../assets/css/minified.css">

    <link rel="shortcut icon" href="../assets/images/logo.png" type="image/x-icon">
    <link
      href="https://unpkg.com/gridjs/dist/theme/mermaid.min.css"
      rel="stylesheet"
    />
    


</head>

<body>
    <div class="preloader">
        <div class="preloader-inner">
            <div class="preloader-icon">
                <span></span>
                <span></span>
            </div>
        </div>
    </div>

    <div class="account-section bg_img" data-background="../assets/images/account-bg.jpg">
        <div class="container">
            <div class="account-title text-center">
                <a href="../" class="back-home"><i class="fas fa-angle-left"></i><span>Back <span
                            class="d-none d-sm-inline-block">To Home</span></span></a>
            </div>
            <div class="account-wrapper">
                <div class="account-body">
                    <h4 id="msg" class="title mb-20">In Out Stats</h4>
                    <form class="account-form">
                        
                        <div id="wrapper"></div>
                        
                    </form>
                </div>
            </div>
        </div>
    </div>

    <script src="../assets/js/minified.js"></script>
    <script src="../assets/js/main.js"></script>
    <script src="https://unpkg.com/gridjs/dist/gridjs.umd.js"></script>
    <script>
      var data = <?php echo $json; ?>;
      new gridjs.Grid({
        
        columns: ["User","In Time","Out Time"],
        sort: true,
        data: data
      }).render(document.getElementById("wrapper"));
    </script>


</body>

</html>