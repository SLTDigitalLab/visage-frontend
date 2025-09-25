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
        //faceapi.draw.drawDetections(canvas, resizedDetections);

        if (resizedDetections.length > 0) {
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
            const frameData = canvas.toDataURL('image/jpeg');
            const imageFile = await fetch(frameData).then(response => response.blob());

            const myDiv = document.getElementById('verify-box');


            const formData = new FormData();
            formData.append('image', imageFile, 'image.jpg');

            // Make the API call and wait for the response
            try {
                // Use the fetch API to send the FormData to verify.php
                const response = await fetch('https://ientrada.raccoon-ai.io/api/verify_face', {
                    method: 'POST',
                    headers: { API: 'abcd', user: 'slt', other: 'N' },
                    mode: 'cors',
                    body: formData
                });

                const data = await response.json();
                console.log(data);

                if (data['msg'] === "Verification Success.") {
                    myDiv.style.backgroundColor = '#16ed07';

                    Swal.fire({
                        position: "top-end",
                        icon: "success",
                        title: "Verification Success.. User is " + data['user'],
                        showConfirmButton: false,
                        timer: 1500
                    });

                    //var myHeading = document.getElementById("msg");
                    //myHeading.textContent = "Verification Success.. User is " + data['user'];
                    if ('speechSynthesis' in window) {
                        var utterance = new SpeechSynthesisUtterance();

                        utterance.text = "User is " + data['user'];
                        utterance.rate = 2;

                        speechSynthesis.speak(utterance);
                    } else {
                        console.error('SpeechSynthesis API is not supported in this browser.');
                    }
                    myDiv.style.backgroundColor = '#ffffff';
                    await delayedTask();
                }
                else {
                    myDiv.style.backgroundColor = '#e10d3e';

                    Swal.fire({
                        position: "top-end",
                        icon: "warning",
                        title: data['msg'],
                        showConfirmButton: false,
                        timer: 1500
                    });

                    //var myHeading = document.getElementById("msg");
                    //myHeading.textContent = "Face Not Clear or Not Register.";
                    if ('speechSynthesis' in window) {
                        var utterance = new SpeechSynthesisUtterance();

                        utterance.text = data['msg'];
                        utterance.rate = 2;

                        speechSynthesis.speak(utterance);
                    } else {
                        console.error('SpeechSynthesis API is not supported in this browser.');
                    }
                    myDiv.style.backgroundColor = '#ffffff';
                    await delayedTask();
                }
            } catch (error) {
                console.error('Error:', error);
            }
        }

        isProcessing = false; // Reset the flag
    }, 100);
});
