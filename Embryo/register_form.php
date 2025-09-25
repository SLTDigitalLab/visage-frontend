<?php
    session_start();
?>

<!DOCTYPE html>
<html lang="en">
<head>
	<!-- Title -->
	<title>IENTRADA | The Embryo</title>

	<!-- Meta -->
	<meta charset="utf-8">
	<meta http-equiv="X-UA-Compatible" content="IE=edge">
	<meta property="og:title" content="IENTRADA | The Embryo">
	<meta name="format-detection" content="telephone=no">

	<!-- Mobile Specific -->
	<meta name="viewport" content="width=device-width, initial-scale=1">

	<!-- Favicon icon -->
	<link rel="shortcut icon" type="image/x-icon" href="images/favicon.png">
    <link rel="stylesheet" href="assets/css/minified.css">
	<link href="vendor/jqvmap/css/jqvmap.min.css" rel="stylesheet">
	<link rel="stylesheet" href="vendor/chartist/css/chartist.min.css">
	<link href="vendor/bootstrap-select/dist/css/bootstrap-select.min.css" rel="stylesheet">
	
	<link class="main-css" href="css/style.css" rel="stylesheet">
	
	<link href="../../../cdn.lineicons.com/2.0/LineIcons.css" rel="stylesheet">
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
    <script>
		function logout() {
			localStorage.clear();
			window.location.href = 'index.html';
		}
	</script>
    <script>
		async function getLoginDataAndValidate() {
			function getLoginData() {
				const username = localStorage.getItem('username');
				const apiKey = localStorage.getItem('apiKey');

				// Check if both username and apiKey are available
				if (username && apiKey) {
					return { username, apiKey };
				} else {
					window.location.href = 'login.html';
				}
			}

			async function validate_user(user, apiKey) {
				try {
					// Use the fetch API to send the FormData to verify.php
					const response = await fetch('https://ientrada.raccoon-ai.io/api/login', {
						method: 'POST',
						headers: { API: apiKey.toString(), user: user.toString() },
						mode: 'cors'
					});

					const data = await response.json();
					console.log(data);

					if (data['login'] === false) {
						return 'false';
					} else {
						return 'true';
					}
				} catch (error) {
					console.error('Error:', error);
				}
			}

			const data_1 = getLoginData();
			console.log(data_1);

			const validator_pr = await validate_user(data_1.username, data_1.apiKey);
			console.log(validator_pr);
			if (validator_pr === 'false') {
				localStorage.clear();
				window.location.href = 'login.html';
			}
		}

		// Call the async function
		getLoginDataAndValidate();
	</script>
    <script>
        function previewImage() {
            var image = document.getElementById('image').files[0];
            var preview = document.getElementById('image-preview');

            preview.src = URL.createObjectURL(image);
            preview.style.display = 'block';
        }

        function startCamera() {
            navigator.mediaDevices.getUserMedia({ video: true })
                .then(function (stream) {
                    var video = document.getElementById('camera-feed');
                    video.srcObject = stream;
                    video.play();
                })
                .catch(function (err) {
                    console.log('Error: ' + err);
                });
        }
        function captureImage() {
            const video = document.getElementById('camera-feed');
            const canvas = document.createElement('canvas');

            // Set canvas dimensions to achieve medium quality
            const mediumQualityWidth = video.videoWidth / 2;
            const mediumQualityHeight = video.videoHeight / 2;
            canvas.width = mediumQualityWidth;
            canvas.height = mediumQualityHeight;

            const context = canvas.getContext('2d');

            // Draw the video frame onto the resized canvas
            context.drawImage(video, 0, 0, mediumQualityWidth, mediumQualityHeight);

            // Convert the captured image to a data URL
            const capturedImage = canvas.toDataURL('image/png');

            // Set the captured image URL to the form input
            document.getElementById('capturedImage').value = capturedImage;

            // Set image preview src
            const preview = document.getElementById('image-preview');
            preview.src = capturedImage;

            // Unhide preview
            preview.style.display = 'block';
}



        document.addEventListener('DOMContentLoaded', function () {
            startCamera();
        });
    </script>

</head>
<body>

    <!--*******************
        Preloader start
    ********************-->
    <div id="preloader">
        <div class="sk-three-bounce">
            <div class="sk-child sk-bounce1"></div>
            <div class="sk-child sk-bounce2"></div>
            <div class="sk-child sk-bounce3"></div>
        </div>
    </div>
    <!--*******************
        Preloader end
    ********************-->

    <!--**********************************
        Main wrapper start
    ***********************************-->
    <div id="main-wrapper">

        <!--**********************************
            Nav header start
        ***********************************-->
        <div class="nav-header">
            <a href="index.html" class="brand-logo">
                <img class="logo-abbr" src="images/logo.png" alt="">
                <img class="logo-compact" src="images/logo-text.png" alt="">
                <img class="brand-title" src="images/logo-text.png" alt="">
            </a>

            <div class="nav-control">
                <div class="hamburger">
                    <span class="line"></span><span class="line"></span><span class="line"></span>
                </div>
            </div>
        </div>
        <!--**********************************
            Nav header end
        ***********************************-->
		
		<!--**********************************
            Header start
        ***********************************-->
        <div class="header">
            <div class="header-content">
                <nav class="navbar navbar-expand">
                    <div class="collapse navbar-collapse justify-content-between">
                        <div class="header-left">
                            <div class="dashboard_bar">
                                Ientrada
                            </div>
                        </div>

                        <ul class="navbar-nav header-right">
							<li class="nav-item dropdown notification_dropdown">
                                <a class="nav-link bell dz-theme-mode" href="javascript:void(0);">
									<i id="icon-light" class="fas fa-sun"></i>
                                    <i id="icon-dark" class="fas fa-moon"></i>
									
                                </a>
							</li>
							<li class="nav-item dropdown notification_dropdown">
                                <a class="nav-link dz-fullscreen" href="javascript:void(0);">
                                    <svg id="icon-full" viewBox="0 0 24 24" width="26" height="26" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" class="css-i6dzq1"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"></path></svg>
                                    <svg id="icon-minimize" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-minimize"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"></path></svg>
                                </a>
							</li>
                            <li class="nav-item dropdown header-profile">
                                <a class="nav-link" href="javascript:void(0);" role="button" data-bs-toggle="dropdown">
									<div class="header-info">
										<span>The Embryo</span> <!-- ADD SESSION RESULTS-->
										<small>ADMIN</small>
									</div>
                                    <img src="images/profile/pic1.jpg" width="20" alt="">
                                </a>
                                <div class="dropdown-menu dropdown-menu-end">
                                <a onclick="logout()" class="dropdown-item ai-icon">
                                        <svg id="icon-logout" xmlns="http://www.w3.org/2000/svg" class="text-danger" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                                        <span class="ms-2">Logout </span>
                                    </a>
                                </div>
                            </li>
                        </ul>
                    </div>
                </nav>
            </div>
        </div>
        <!--**********************************
            Header end ti-comment-alt
        ***********************************-->

        <!--**********************************
            Sidebar start
        ***********************************-->
         <div class="deznav">
            <div class="deznav-scroll">
				<ul class="metismenu" id="menu">
                    <li><a class="has-arrow ai-icon" href="javascript:void()" aria-expanded="false">
							<i class="flaticon-381-networking"></i>
							<span class="nav-text">Employees</span>
						</a>
                        <ul aria-expanded="false">
							<li><a href="index.html">Employees</a></li>
							<li><a href="register_form.php">Add new Employee</a></li>
						</ul>

                    </li>
                    <li>
						<a class="ai-icon" href="verify.html" aria-expanded="false">
						<i class="flaticon-381-fingerprint"></i>
							<span class="nav-text">Normal</span>
						</a>
                    </li>
					<li>
						<a class="ai-icon" href="in.html" aria-expanded="false">
							<i class="flaticon-381-diamond"></i>
							<span class="nav-text">Entrance</span>
						</a>
					</li>
					<li>
						<a class="ai-icon" href="out.html" aria-expanded="false">
							<i class="flaticon-381-privacy"></i>
							<span class="nav-text">Exit</span>
						</a>
					</li>

                </ul>

				<div class="plus-box">
					<a href="" class="text-danger" data-bs-toggle="modal"></a>
				</div>
				<div class="copyright">
					<p><strong>IENTRADA</strong> © 2024 All Rights Reserved</p>
					<p>Product by The Embryo</p>
				</div>
			</div>
        </div>
        <!--**********************************
            Sidebar end
        ***********************************-->

		<!--**********************************
            Content body start
        ***********************************-->
        <div class="content-body default-height default-height">
            <!-- row -->
			<div class="container-fluid">
                <div class="row">
					<div id="verify-box" class="col-12" >
						<div class="card">
                            <form class="account-form" action="register.php" method="post" enctype="multipart/form-data">
                                <div class="form-group">
                                    <label for="sign-up">User ID </label>
                                    <input type="text" placeholder="Enter Unique ID " id="sign-up" name="nic" required>
                                </div>
                                <input type="hidden" name="capturedImage" id="capturedImage" required><br>
                                <div class="form-group">
                                    <video style="width: -webkit-fill-available; width: -moz-available;" class="center"
                                           id="camera-feed" autoplay playsinline></video>
                                </div>
                                <div class="form-group text-center">
                                    <button class="mt-1 mb-1" type="button" id="capture-btn" onclick="captureImage()">Capture
                                        Image</button>
                                </div>
                                <div class="form-group">
                                    <img id="image-preview" src="" style="display: none; width: -webkit-fill-available;">
                                </div>
                                <div class="form-group text-center">
                                    <button type="submit" onclick="loading()" class="mt-2 mb-2">Register</button>
                                </div>
                            </form>
						</div>
					</div>
			   </div>
            </div>
        </div>
        <!--**********************************
            Content body end
        ***********************************-->
		

        <!--**********************************
            Footer start
        ***********************************-->
        <div class="footer">
            <div class="copyright">
                <p>Copyright © Designed &amp; Developed by <a href="https://www.sltdigitallab.lk/" target="_blank">The Embryo</a> 2024</p>
            </div>
        </div>

    </div>
    <!--**********************************
        Main wrapper end
    ***********************************-->

    <!--**********************************
        Scripts
    ***********************************-->
    <!-- Required vendors -->
    <script src="vendor/global/global.min.js"></script>
	<script src="vendor/bootstrap-select/dist/js/bootstrap-select.min.js"></script>

	
	<!-- Dashboard 1 -->
    <script src="js/dashboard/dashboard-1.js"></script>
    <script src="js/custom.min.js"></script>
    <script src="js/deznav-init.js"></script>
    <script src="js/demo.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
</body>
</html>

<?php
if (isset($_SESSION['register'])){
    if ($_SESSION['register'] == "success"){
        echo ' <script> Swal.fire({
                        position: "top-end",
                        icon: "success",
                        title: "Registration success.",
                        showConfirmButton: false,
                        timer: 1500
                    });</script>';
        unset($_SESSION['register']);
    }
    else{
        echo ' <script> Swal.fire({
                        position: "top-end",
                        icon: "warning",
                        title: "Registration failed.",
                        showConfirmButton: false,
                        timer: 1500
                    });</script>';
        unset($_SESSION['register']);
    }
}