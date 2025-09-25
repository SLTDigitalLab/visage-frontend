const video = document.getElementById('video');
let isProcessing = false; // Flag to prevent multiple API calls


Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri('/models')
]).then(startVideo);

async function startVideo() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        video.srcObject = stream;
    } catch (error) {
        // Fallback for older browsers
        console.error('Error accessing the camera:', error);
        try {
            const stream = await navigator.getUserMedia({ video: true });
            video.srcObject = stream;
        } catch (fallbackError) {
            console.error('Fallback error accessing the camera:', fallbackError);
        }
    }
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

video.addEventListener('play', () => {
    const canvas = faceapi.createCanvasFromMedia(video);
    document.body.append(canvas);
    const displaySize = { width: video.width, height: video.height };
    faceapi.matchDimensions(canvas, displaySize);

    setInterval(async () => {
        if (isProcessing) return; // Prevent multiple API calls
        isProcessing = true; // Set the flag to true

        const detections = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions());
        const resizedDetections = faceapi.resizeResults(detections, displaySize);

        canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
        // faceapi.draw.drawDetections(canvas, resizedDetections);

        if (resizedDetections.length > 0) {
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
            const frameData = canvas.toDataURL('image/jpeg');
            const imageFile = await fetch(frameData).then(response => response.blob());

            const formData = new FormData();
            formData.append('image', imageFile, 'image.jpg');
            let user_loc = localStorage.getItem('username');
            let apiKey = localStorage.getItem('apiKey');

            let user_lat = '';
            let user_lon = '';

            try {
                const position = await new Promise((resolve, reject) => {
                    navigator.geolocation.getCurrentPosition(resolve, reject, {
                        enableHighAccuracy: true,
                        timeout: 5000
                    });
                });

                user_lat = position.coords.latitude.toString();
                user_lon = position.coords.longitude.toString();
            } catch (geoError) {
                console.warn('Unable to retrieve location:', geoError);
            }

            // Make the API call and wait for the response
            try {
                const response = await fetch('https://ientrada.raccoon-ai.io/api/verify_face', {
                    method: 'POST',
                    headers: {
                        API: apiKey,
                        user: user_loc,
                        other: 'o',
                        userlat: user_lat,
                        userlon: user_lon
                    },
                    mode: 'cors',
                    body: formData
                });

                const data = await response.json();
                console.log(data);

                if (data['msg'] === "Ohh. This user is not registered.") {
                    document.getElementById('msg-ver').textContent = "Looks like you are not Register."
                }
                if (data['msg'] === "Face Not Detected.") {
                    document.getElementById('msg-ver').textContent = "Face Not Clear."
                }

                if (data['msg'] === "Verification Success.") {
                    if (data['msg2'] === "User is not Entered yet.") {
                        Swal.fire({
                            title: "You are in wrong page?",
                            text: "Do you need to access In page?",
                            icon: "warning",
                            showCancelButton: true,
                            confirmButtonColor: "#3085d6",
                            cancelButtonColor: "#d33",
                            confirmButtonText: "Yes"
                        }).then((result) => {
                            if (result.isConfirmed) {
                                window.location.href = 'in.html';
                            }
                        });
                    } else {
                        window.location.href = 'result.html?userName=' + data['user'] + '&type=exit&sp_msg=' + data['sp_msg'];
                    }
                }

                if (data['msg'] === "Ohh. Face Not Detected.") {
                    document.getElementById('msg-ver').textContent = "Face Not Clear."
                } else {
                    console.log("Processing....");
                }
            } catch (error) {
                console.error('Error:', error);
            }
        }

        isProcessing = false; // Reset the flag
    }, 100);
});
