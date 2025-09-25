const video = document.getElementById('video');

// --- Main Execution ---

// 1. Load the face detection model
Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri('/models')
]).then(startVideo);

// 2. Start the video stream
async function startVideo() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: 'user' // Use the front camera
            }
        });
        video.srcObject = stream;
        document.getElementById('msg-ver').textContent = "Please look at the camera...";
    } catch (error) {
        console.error('Error accessing the camera:', error);
        document.getElementById('msg-ver').textContent = "Camera access denied or unavailable.";
        Swal.fire({
            icon: 'error',
            title: 'Camera Error',
            text: 'Could not access the camera. Please ensure it is not being used by another application and that you have granted permission.',
        });
    }
}

// 3. Add event listener to start detection when video plays
video.addEventListener('play', async () => {
    // Create a canvas for drawing over the video
    const canvas = faceapi.createCanvasFromMedia(video);
    document.body.append(canvas);
    const displaySize = {
        width: video.width,
        height: video.height
    };
    faceapi.matchDimensions(canvas, displaySize);

    // --- Get Geolocation ONCE ---
    let user_lat = '';
    let user_lon = '';
    try {
        const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: true,
                timeout: 8000 // 8-second timeout
            });
        });
        user_lat = position.coords.latitude.toString();
        user_lon = position.coords.longitude.toString();
        console.log(`Location acquired: ${user_lat}, ${user_lon}`);
    } catch (geoError) {
        // If location fails, show an error and do not start the verification loop
        document.getElementById('msg-ver').textContent = "Could not get location.";
        Swal.fire({
            icon: 'error',
            title: 'Location Error',
            text: 'Could not get your location. Please enable location services and grant permission.',
        });
        return; // Stop execution
    }

    // --- Start the Detection Loop ---
    let isProcessing = false; // Flag to prevent multiple successful detections
    (async function detectLoop() {
        if (isProcessing) return; // If a successful verification is in progress, stop

        const detections = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions());
        const resizedDetections = faceapi.resizeResults(detections, displaySize);

        canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);

        // If a face is detected and we aren't already processing it
        if (resizedDetections.length > 0) {
            isProcessing = true; // Set flag to prevent re-entry
            document.getElementById('msg-ver').textContent = "Face detected. Verifying...";

            // Capture the current frame
            const frameCanvas = document.createElement('canvas');
            frameCanvas.width = video.videoWidth;
            frameCanvas.height = video.videoHeight;
            frameCanvas.getContext('2d').drawImage(video, 0, 0, frameCanvas.width, frameCanvas.height);
            const frameData = frameCanvas.toDataURL('image/jpeg');
            const imageFile = await fetch(frameData).then(res => res.blob());

            const formData = new FormData();
            formData.append('image', imageFile, 'image.jpg');
            
            const user_loc = localStorage.getItem('username');
            const apiKey = localStorage.getItem('apiKey');

            try {
                const response = await fetch('https://ientrada.raccoon-ai.io/api/verify_face', {
                    method: 'POST',
                    headers: {
                        API: apiKey,
                        user: user_loc,
                        other: 'i',
                        userlat: user_lat,
                        userlon: user_lon
                    },
                    mode: 'cors',
                    body: formData
                });

                if (!response.ok) {
                    throw new Error(`Server error: ${response.status}`);
                }

                const data = await response.json();
                console.log(data);

                // Handle API response
                if (data['msg'] === "Verification Success.") {
                    if (data['msg2'] === "User is not exited yet.") {
                        Swal.fire({
                            title: "You are in the wrong page?",
                            text: "Do you need to access the Out page?",
                            icon: "warning",
                            showCancelButton: true,
                            confirmButtonColor: "#3085d6",
                            cancelButtonColor: "#d33",
                            confirmButtonText: "Yes"
                        }).then((result) => {
                            if (result.isConfirmed) {
                                window.location.href = 'out.html';
                            } else {
                                isProcessing = false; // Allow retrying if user cancels
                            }
                        });
                    } else {
                        // On final success, redirect
                        window.location.href = `result.html?userName=${data['user']}&type=enter&sp_msg=${data['sp_msg']}`;
                    }
                } else {
                    // Handle other messages as non-fatal errors and allow retrying
                    document.getElementById('msg-ver').textContent = data['msg'] || "Verification failed. Please try again.";
                    isProcessing = false; // Reset flag to allow another attempt
                }

            } catch (error) {
                console.error('API Error:', error);
                document.getElementById('msg-ver').textContent = "Verification failed. Check connection.";
                isProcessing = false; // Reset flag to allow another attempt
            }
        }

        // Schedule the next loop iteration, but only if not already processing a success
        if (!isProcessing) {
            setTimeout(detectLoop, 200); // Check again in 200ms
        }
    })();
});