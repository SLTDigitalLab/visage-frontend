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

// Usage:
async function delayedTask() {
    await sleep(2000); // Sleep for 2 seconds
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

            // Make the API call and wait for the response
            try {
                // Use the fetch API to send the FormData to verify.php
                const response = await fetch('https://ientrada.raccoon-ai.io/api/verify_face', {
                    method: 'POST',
                    headers: { API: 'abcd', user: 'slt', other: 'i' },
                    mode: 'cors',
                    body: formData
                });

                const data = await response.json();
                console.log(data);

                if (data['msg'] === "Ohh. This user is not registered.") {

                    Swal.fire({
                        position: "top-end",
                        icon: "warning",
                        title: "Not Register",
                        showConfirmButton: false,
                        timer: 1500
                    });

                    if ('speechSynthesis' in window) {
                        var utterance = new SpeechSynthesisUtterance();

                        utterance.text = "not register.";
                        utterance.rate = 2;
                        speechSynthesis.speak(utterance);
                    } else {
                        console.error('SpeechSynthesis API is not supported in this browser.');
                    }
                    await delayedTask();
                }
                if (data['msg'] === "Face Not Detected.") {
                    Swal.fire({
                        position: "top-end",
                        icon: "warning",
                        title: "Face Not Detected.",
                        showConfirmButton: false,
                        timer: 1500
                    });
                    if ('speechSynthesis' in window) {
                        var utterance = new SpeechSynthesisUtterance();

                        utterance.text = "not clear.";
                        utterance.rate = 2;
                        speechSynthesis.speak(utterance);
                    } else {
                        console.error('SpeechSynthesis API is not supported in this browser.');
                    }
                    await delayedTask();
                }

                if (data['msg'] === "Verification Success.") {
                    if (data['msg2'] === "User is not exited yet.") {
                        Swal.fire({
                            position: "top-end",
                            icon: "warning",
                            title: "Verification Success.. User " + data['user'] + " already Entered the Office.",
                            showConfirmButton: false,
                            timer: 1500
                        });
                        if ('speechSynthesis' in window) {
                            var utterance = new SpeechSynthesisUtterance();

                            utterance.text = data['user'] + " already Entered the Office.";
                            utterance.rate = 2;
                            speechSynthesis.speak(utterance);
                        } else {
                            console.error('SpeechSynthesis API is not supported in this browser.');
                        }

                        await delayedTask();
                    }
                    else {
                        Swal.fire({
                            position: "top-end",
                            icon: "success",
                            title: data['user'] + " entered the office.",
                            showConfirmButton: false,
                            timer: 1500
                        });
                        var user = data['user'];
                        updateUser(user);
                        if ('speechSynthesis' in window) {
                            var utterance = new SpeechSynthesisUtterance();

                            utterance.text = data['user'] + " entered office.";
                            utterance.rate = 2;
                            speechSynthesis.speak(utterance);
                        } else {
                            console.error('SpeechSynthesis API is not supported in this browser.');
                        }
                        await delayedTask();
                    }

                }

                if (data['msg'] === "Ohh. Face Not Detected.") {
                    Swal.fire({
                        position: "top-end",
                        icon: "warning",
                        title: "Face not Detected.",
                        showConfirmButton: false,
                        timer: 1500
                    });
                    if ('speechSynthesis' in window) {
                        var utterance = new SpeechSynthesisUtterance();

                        utterance.text = "Not Clear.";
                        utterance.rate = 2;

                        speechSynthesis.speak(utterance);
                    } else {
                        console.error('SpeechSynthesis API is not supported in this browser.');
                    }
                    await delayedTask();
                }

                else {
                    console.log("Processing....");
                }
            } catch (error) {
                console.error('Error:', error);
            }
        }

        isProcessing = false; // Reset the flag
    }, 100);
});



function updateUser(user) {
    console.log(user);

    // Create a XMLHttpRequest object
    var xhr = new XMLHttpRequest();

    // Define callback function for state changes
    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4 && xhr.status === 200) {
            console.log(xhr.responseText);
        }
    };

    // Open and send the request
    xhr.open("POST", "update.php", true);
    xhr.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

    // Prepare the data to send
    var data = "user=" + encodeURIComponent(user);

    xhr.send(data);

}




