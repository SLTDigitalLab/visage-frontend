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
    faceapi.draw.drawDetections(canvas, resizedDetections);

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
          headers: { API: 'abcd', user: 'slt', other: 'o' },
          mode: 'cors',
          body: formData
        });

        const data = await response.json();
        console.log(data);

        if (data['msg'] == "Ohh. This user is not registered.") {
          var myHeading = document.getElementById("msg");
          myHeading.textContent = "User is Not Register.";
          if ('speechSynthesis' in window) {
            var utterance = new SpeechSynthesisUtterance();

            utterance.text = "This user is not register.";
            utterance.rate = 2;
            speechSynthesis.speak(utterance);
          } else {
            console.error('SpeechSynthesis API is not supported in this browser.');
          }
          await delayedTask();
        }
        if (data['msg'] == "Face Not Detected.") {
          var myHeading = document.getElementById("msg");
          myHeading.textContent = "Face Not Clear";
          if ('speechSynthesis' in window) {
            var utterance = new SpeechSynthesisUtterance();

            utterance.text = "Face is not clear.";
            utterance.rate = 2;
            speechSynthesis.speak(utterance);
          } else {
            console.error('SpeechSynthesis API is not supported in this browser.');
          }
          await delayedTask();
        }

        if (data['msg'] == "Verification Success.") {
          if (data['msg2'] == "User is not Entered yet.") {
            var myHeading = document.getElementById("msg");
            myHeading.textContent = "Verification Success.. User " + data['user'] + " already Exited the Office.";
            if ('speechSynthesis' in window) {
              var utterance = new SpeechSynthesisUtterance();

              utterance.text = "Verification Success.. User " + data['user'] + " already Exited the Office.";
              utterance.rate = 2;
              speechSynthesis.speak(utterance);
            } else {
              console.error('SpeechSynthesis API is not supported in this browser.');
            }
            await delayedTask();
          }
          else {
            var myHeading = document.getElementById("msg");
            myHeading.textContent = "Verification Success.. User is " + data['user'] + " Success you are Successfully Exited office.";
            var user = data['user'];
            updateUser(user);
            if ('speechSynthesis' in window) {
              var utterance = new SpeechSynthesisUtterance();

              utterance.text = "Verification Success.. User is " + data['user'] + " Success you are Successfully Exited office.";
              utterance.rate = 2;
              speechSynthesis.speak(utterance);
            } else {
              console.error('SpeechSynthesis API is not supported in this browser.');
            }
            await delayedTask();
          }

        }

        if (data['msg'] == "Ohh. Face Not Detected.") {
          var myHeading = document.getElementById("msg");
          myHeading.textContent = "Face Not Detected or Not Clear.";
          if ('speechSynthesis' in window) {
            var utterance = new SpeechSynthesisUtterance();

            utterance.text = "Face Not Detected or Not Clear.";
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

