/**
 * VISAGE Entry Verification System
 * Enhanced face detection and verification for entry access
 */

class EntryVerificationSystem {
    constructor() {
        this.video = document.getElementById('video');
        this.isProcessing = false;
        this.detectionActive = false;
        this.userLocation = null;
        this.detectionCanvas = null;
        this.detectionInterval = null;
        this.statusUpdateInterval = null;
        this.userData = null;
        
        // Configuration
        this.config = {
            detectionOptions: {
                inputSize: 416,
                scoreThreshold: 0.5
            },
            locationTimeout: 8000,
            detectionInterval: 200,
            verificationDelay: 1000,
            maxRetries: 3
        };
        
        this.init();
    }

    /**
     * Initialize the verification system
     */
    async init() {
        try {
            await this.validateUserSession();
            await this.loadFaceDetectionModels();
            await this.getUserLocation();
            await this.initializeCamera();
            this.startVerificationSystem();
        } catch (error) {
            console.error('Initialization failed:', error);
            this.handleError('INIT_ERROR', error.message);
        }
    }

    /**
     * Validate user session
     */
    async validateUserSession() {
        this.userData = this.getStoredUserData();
        
        if (!this.userData) {
            throw new Error('No user session found');
        }

        const isValid = await this.validateSession(
            this.userData.username, 
            this.userData.apiKey, 
            this.userData.sessionId
        );

        if (!isValid) {
            throw new Error('Invalid session');
        }
    }

    /**
     * Get stored user data from localStorage
     */
    getStoredUserData() {
        const username = localStorage.getItem('username');
        const apiKey = localStorage.getItem('apiKey');
        const sessionId = localStorage.getItem('session_id');

        if (!username || !apiKey || !sessionId) {
            return null;
        }

        return { username, apiKey, sessionId };
    }

    /**
     * Validate user session with API
     */
    async validateSession(username, apiKey, sessionId) {
        try {
            const response = await fetch('https://ientrada.raccoon-ai.io/api/log_val', {
                method: 'POST',
                headers: {
                    'API': apiKey,
                    'user': username,
                    'key': sessionId
                },
                mode: 'cors'
            });

            const data = await response.json();
            return data.login !== false;
        } catch (error) {
            console.error('Session validation error:', error);
            return false;
        }
    }

    /**
     * Load face detection models
     */
    async loadFaceDetectionModels() {
        this.updateStatus('fas fa-download', 'Loading AI Models', 'Preparing face detection system...');
        
        if (typeof faceapi === 'undefined') {
            throw new Error('Face-api library not loaded');
        }

        try {
            await Promise.all([
                faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
                faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
                faceapi.nets.faceRecognitionNet.loadFromUri('/models')
            ]);
        } catch (error) {
            // Fallback to just tiny face detector if others fail
            await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
        }
    }

    /**
     * Get user's current location
     */
    async getUserLocation() {
        this.updateStatus('fas fa-map-marker-alt', 'Getting Location', 'Location access is required for security...');
        
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation not supported'));
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    this.userLocation = {
                        lat: position.coords.latitude.toString(),
                        lon: position.coords.longitude.toString()
                    };
                    resolve(this.userLocation);
                },
                (error) => {
                    reject(new Error(`Location error: ${error.message}`));
                },
                {
                    enableHighAccuracy: true,
                    timeout: this.config.locationTimeout,
                    maximumAge: 0
                }
            );
        });
    }

    /**
     * Initialize camera
     */
    async initializeCamera() {
        this.updateStatus('fas fa-video', 'Starting Camera', 'Requesting camera access...');
        
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'user',
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            });

            this.video.srcObject = stream;
            
            // Wait for video metadata to load
            await new Promise((resolve) => {
                this.video.addEventListener('loadedmetadata', resolve, { once: true });
            });

            this.createDetectionCanvas();
            
        } catch (error) {
            throw new Error(`Camera access failed: ${error.message}`);
        }
    }

    /**
     * Create canvas for face detection overlay
     */
    createDetectionCanvas() {
        if (this.detectionCanvas) {
            this.detectionCanvas.remove();
        }

        this.detectionCanvas = faceapi.createCanvasFromMedia(this.video);
        this.detectionCanvas.style.position = 'absolute';
        this.detectionCanvas.style.top = '0';
        this.detectionCanvas.style.left = '0';
        this.detectionCanvas.style.zIndex = '60';
        this.detectionCanvas.style.pointerEvents = 'none';
        this.detectionCanvas.style.opacity = '0.8';
        
        const cameraView = document.querySelector('.camera-view');
        if (cameraView) {
            cameraView.appendChild(this.detectionCanvas);
        }

        const displaySize = {
            width: this.video.offsetWidth,
            height: this.video.offsetHeight
        };
        faceapi.matchDimensions(this.detectionCanvas, displaySize);
    }

    /**
     * Start the verification system
     */
    startVerificationSystem() {
        this.updateStatus('fas fa-user-check', 'System Ready', 'Position your face in the guide circle');
        this.detectionActive = true;
        this.startFaceDetectionLoop();
    }

    /**
     * Start face detection loop
     */
    startFaceDetectionLoop() {
        this.detectionInterval = setInterval(async () => {
            if (!this.detectionActive || this.isProcessing) {
                return;
            }

            try {
                await this.detectAndVerifyFace();
            } catch (error) {
                console.error('Detection loop error:', error);
            }
        }, this.config.detectionInterval);
    }

    /**
     * Detect and verify face
     */
    async detectAndVerifyFace() {
        const detections = await faceapi.detectAllFaces(
            this.video, 
            new faceapi.TinyFaceDetectorOptions(this.config.detectionOptions)
        );

        // Clear previous detections
        if (this.detectionCanvas) {
            const ctx = this.detectionCanvas.getContext('2d');
            ctx.clearRect(0, 0, this.detectionCanvas.width, this.detectionCanvas.height);
        }

        if (detections.length === 0) {
            return;
        }

        // Draw detection boxes (optional, for debugging)
        if (this.detectionCanvas && detections.length > 0) {
            const displaySize = {
                width: this.video.offsetWidth,
                height: this.video.offsetHeight
            };
            const resizedDetections = faceapi.resizeResults(detections, displaySize);
            
            // Optional: Draw detection boxes
            // faceapi.draw.drawDetections(this.detectionCanvas, resizedDetections);
        }

        // Process the first detected face
        this.isProcessing = true;
        this.detectionActive = false;
        
        await this.processFaceVerification();
    }

    /**
     * Process face verification
     */
    async processFaceVerification() {
        try {
            this.updateStatus('fas fa-cog fa-spin', 'Face Detected', 'Analyzing and verifying identity...');
            this.showProgress(20);

            // Capture current frame
            const imageBlob = await this.captureVideoFrame();
            this.showProgress(40);

            // Prepare verification request
            const formData = new FormData();
            formData.append('image', imageBlob, 'verification.jpg');
            this.showProgress(60);

            // Make verification API call
            const response = await fetch('https://ientrada.raccoon-ai.io/api/verify_face', {
                method: 'POST',
                headers: {
                    'API': this.userData.apiKey,
                    'user': this.userData.username,
                    'other': 'i', // 'i' for entry
                    'userlat': this.userLocation.lat,
                    'userlon': this.userLocation.lon
                },
                mode: 'cors',
                body: formData
            });

            if (!response.ok) {
                throw new Error(`API request failed: ${response.status}`);
            }

            const result = await response.json();
            this.showProgress(100);

            await this.handleVerificationResult(result);

        } catch (error) {
            console.error('Verification error:', error);
            this.handleError('VERIFICATION_ERROR', error.message);
        }
    }

    /**
     * Capture current video frame
     */
    async captureVideoFrame() {
        const canvas = document.createElement('canvas');
        canvas.width = this.video.videoWidth;
        canvas.height = this.video.videoHeight;
        
        const ctx = canvas.getContext('2d');
        ctx.drawImage(this.video, 0, 0, canvas.width, canvas.height);
        
        return new Promise((resolve) => {
            canvas.toBlob(resolve, 'image/jpeg', 0.8);
        });
    }

    /**
     * Handle verification result
     */
    async handleVerificationResult(result) {
        console.log('Verification result:', result);

        if (result.msg === "Verification Success.") {
            if (result.msg2 && result.msg2.includes("not exited yet")) {
                // User should be on exit page
                await this.handleWrongPageScenario('exit');
            } else {
                // Successful verification
                this.handleSuccessfulVerification(result);
            }
        } else {
            // Handle verification failures
            this.handleVerificationFailure(result);
        }
    }

    /**
     * Handle wrong page scenario
     */
    async handleWrongPageScenario(correctPage) {
        this.updateStatus('fas fa-exchange-alt', 'Wrong Page Detected', 'You should use the exit page');

        const result = await Swal.fire({
            title: 'Wrong Verification Page',
            text: `It looks like you should be using the ${correctPage} page. Would you like to switch?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#48bb78',
            cancelButtonColor: '#6c757d',
            confirmButtonText: `Go to ${correctPage.charAt(0).toUpperCase() + correctPage.slice(1)}`,
            cancelButtonText: 'Stay Here'
        });

        if (result.isConfirmed) {
            const targetPage = correctPage === 'exit' ? 'out.html' : 'in.html';
            window.location.href = targetPage;
        } else {
            // Reset system for another attempt
            setTimeout(() => {
                this.resetSystem();
            }, 2000);
        }
    }

    /**
     * Handle successful verification
     */
    handleSuccessfulVerification(result) {
        this.updateStatus('fas fa-check-circle', 'Verification Complete', 'Access granted! Redirecting...');
        
        // Play success sound (optional)
        this.playNotificationSound('success');

        // Redirect to results page
        setTimeout(() => {
            const params = new URLSearchParams({
                userName: result.user || 'Unknown',
                type: 'enter',
                sp_msg: result.sp_msg || ''
            });
            window.location.href = `result.html?${params.toString()}`;
        }, 1500);
    }

    /**
     * Handle verification failure
     */
    handleVerificationFailure(result) {
        let errorMessage = 'Please try again';
        let errorIcon = 'fas fa-exclamation-circle';

        switch (result.msg) {
            case "Face Not Detected.":
            case "Ohh. Face Not Detected.":
                errorMessage = 'Position your face clearly in the guide circle';
                errorIcon = 'fas fa-user-circle';
                break;
            case "Ohh. This user is not registered.":
                errorMessage = 'User not registered in the system';
                errorIcon = 'fas fa-user-slash';
                break;
            case "Location error.":
                errorMessage = 'You must be in an authorized location';
                errorIcon = 'fas fa-map-marker-alt';
                break;
            default:
                errorMessage = result.msg || 'Verification failed';
        }

        this.updateStatus(errorIcon, 'Verification Failed', errorMessage);
        
        // Play error sound (optional)
        this.playNotificationSound('error');

        // Reset after delay
        setTimeout(() => {
            this.resetSystem();
        }, 3000);
    }

    /**
     * Handle system errors
     */
    handleError(errorType, errorMessage) {
        console.error(`System error (${errorType}):`, errorMessage);
        
        let userMessage = 'System error occurred';
        let shouldRedirect = false;

        switch (errorType) {
            case 'INIT_ERROR':
                userMessage = 'Failed to initialize system';
                shouldRedirect = true;
                break;
            case 'SESSION_ERROR':
                userMessage = 'Invalid session. Please log in again';
                shouldRedirect = true;
                break;
            case 'CAMERA_ERROR':
                userMessage = 'Camera access required for verification';
                break;
            case 'LOCATION_ERROR':
                userMessage = 'Location access is required for security';
                break;
            case 'VERIFICATION_ERROR':
                userMessage = 'Verification service temporarily unavailable';
                break;
        }

        this.updateStatus('fas fa-exclamation-triangle', 'System Error', userMessage);

        if (shouldRedirect) {
            setTimeout(() => {
                localStorage.clear();
                window.location.href = 'login.html';
            }, 3000);
        } else {
            setTimeout(() => {
                this.resetSystem();
            }, 5000);
        }
    }

    /**
     * Reset system for another verification attempt
     */
    resetSystem() {
        this.isProcessing = false;
        this.detectionActive = true;
        this.updateStatus('fas fa-user-check', 'System Ready', 'Position your face in the guide circle');
        this.hideProgress();
    }

    /**
     * Update status message
     */
    updateStatus(icon, title, subtitle) {
        const messageIcon = document.getElementById('message-icon');
        const messageText = document.getElementById('message-text');
        const messageSubtext = document.getElementById('message-subtext');

        if (messageIcon) messageIcon.className = `${icon} message-icon`;
        if (messageText) messageText.textContent = title;
        if (messageSubtext) messageSubtext.textContent = subtitle;
    }

    /**
     * Show progress indicator
     */
    showProgress(percentage) {
        const progressContainer = document.getElementById('progress-container');
        const progressBar = document.getElementById('progress-bar');

        if (progressContainer) {
            progressContainer.style.display = 'block';
        }
        if (progressBar) {
            progressBar.style.width = `${percentage}%`;
        }
    }

    /**
     * Hide progress indicator
     */
    hideProgress() {
        const progressContainer = document.getElementById('progress-container');
        const progressBar = document.getElementById('progress-bar');

        if (progressContainer) {
            progressContainer.style.display = 'none';
        }
        if (progressBar) {
            progressBar.style.width = '0%';
        }
    }

    /**
     * Play notification sound
     */
    playNotificationSound(type) {
        // Optional: implement sound notifications
        try {
            const audio = new Audio();
            audio.src = type === 'success' ? 'sounds/success.mp3' : 'sounds/error.mp3';
            audio.volume = 0.3;
            audio.play().catch(() => {
                // Sound play failed, ignore
            });
        } catch (error) {
            // Sound not available, ignore
        }
    }

    /**
     * Cleanup resources
     */
    cleanup() {
        if (this.detectionInterval) {
            clearInterval(this.detectionInterval);
        }
        if (this.statusUpdateInterval) {
            clearInterval(this.statusUpdateInterval);
        }
        if (this.detectionCanvas) {
            this.detectionCanvas.remove();
        }
        if (this.video && this.video.srcObject) {
            const tracks = this.video.srcObject.getTracks();
            tracks.forEach(track => track.stop());
        }
    }
}

// Initialize the system when page loads
document.addEventListener('DOMContentLoaded', () => {
    // Wait for face-api to load if not already available
    if (typeof faceapi !== 'undefined') {
        new EntryVerificationSystem();
    } else {
        // Wait for face-api to load
        const checkFaceAPI = setInterval(() => {
            if (typeof faceapi !== 'undefined') {
                clearInterval(checkFaceAPI);
                new EntryVerificationSystem();
            }
        }, 100);

        // Timeout after 10 seconds
        setTimeout(() => {
            clearInterval(checkFaceAPI);
            console.error('Face-api failed to load');
        }, 10000);
    }
});

// Handle page visibility change
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Page is hidden, pause detection
        if (window.entrySystem) {
            window.entrySystem.detectionActive = false;
        }
    } else {
        // Page is visible, resume detection
        if (window.entrySystem && !window.entrySystem.isProcessing) {
            window.entrySystem.detectionActive = true;
        }
    }
});

// Handle window beforeunload
window.addEventListener('beforeunload', () => {
    if (window.entrySystem) {
        window.entrySystem.cleanup();
    }
});