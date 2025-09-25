/**
 * VISAGE Exit Verification System
 * Enhanced face detection and verification for exit access
 */

class ExitVerificationSystem {
    constructor() {
        this.video = document.getElementById('video');
        this.isProcessing = false;
        this.detectionActive = false;
        this.userLocation = null;
        this.detectionCanvas = null;
        this.detectionInterval = null;
        this.locationCheckInterval = null;
        this.userData = null;
        this.retryCount = 0;
        
        // Configuration
        this.config = {
            detectionOptions: {
                inputSize: 416,
                scoreThreshold: 0.5
            },
            locationTimeout: 5000,
            detectionInterval: 150, // Slightly faster for exit
            verificationDelay: 800,
            maxRetries: 3,
            locationUpdateInterval: 30000 // Update location every 30 seconds
        };
        
        this.init();
    }

    /**
     * Initialize the exit verification system
     */
    async init() {
        try {
            await this.validateUserSession();
            await this.loadFaceDetectionModels();
            await this.initializeCamera();
            this.startLocationTracking();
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
        this.detectionCanvas.style.opacity = '0.7';
        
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
     * Start location tracking for exit verification
     */
    startLocationTracking() {
        // Get initial location
        this.updateUserLocation();
        
        // Set up periodic location updates
        this.locationCheckInterval = setInterval(() => {
            this.updateUserLocation();
        }, this.config.locationUpdateInterval);
    }

    /**
     * Update user location
     */
    async updateUserLocation() {
        try {
            const position = await this.getCurrentPosition();
            this.userLocation = {
                lat: position.coords.latitude.toString(),
                lon: position.coords.longitude.toString()
            };
        } catch (error) {
            console.warn('Location update failed:', error);
            // Don't throw error for exit - location might be optional
        }
    }

    /**
     * Get current position
     */
    getCurrentPosition() {
        return new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(
                resolve,
                reject,
                {
                    enableHighAccuracy: true,
                    timeout: this.config.locationTimeout,
                    maximumAge: 30000 // Allow 30-second-old location for exit
                }
            );
        });
    }

    /**
     * Start the verification system
     */
    startVerificationSystem() {
        this.updateStatus('fas fa-sign-out-alt', 'Exit System Ready', 'Position your face in the guide circle');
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
                this.retryCount++;
                
                if (this.retryCount > this.config.maxRetries) {
                    this.handleError('DETECTION_ERROR', 'Face detection failed multiple times');
                }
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
            // Reset retry count on no detection
            this.retryCount = 0;
            return;
        }

        // Multiple faces detected - show warning
        if (detections.length > 1) {
            this.updateStatus('fas fa-users', 'Multiple Faces Detected', 'Please ensure only one person is visible');
            return;
        }

        // Draw detection visualization (optional)
        if (this.detectionCanvas && detections.length > 0) {
            const displaySize = {
                width: this.video.offsetWidth,
                height: this.video.offsetHeight
            };
            const resizedDetections = faceapi.resizeResults(detections, displaySize);
            
            // Optional: Draw detection indicator
            const ctx = this.detectionCanvas.getContext('2d');
            const detection = resizedDetections[0];
            const { x, y, width, height } = detection.box;
            
            ctx.strokeStyle = '#ff6b6b';
            ctx.lineWidth = 2;
            ctx.strokeRect(x, y, width, height);
        }

        // Process the detected face
        this.isProcessing = true;
        this.detectionActive = false;
        
        await this.processFaceVerification();
    }

    /**
     * Process face verification for exit
     */
    async processFaceVerification() {
        try {
            this.updateStatus('fas fa-cog fa-spin', 'Face Detected', 'Verifying exit authorization...');
            this.showProgress(15);

            // Update location before verification
            await this.updateUserLocation();
            this.showProgress(30);

            // Capture current frame
            const imageBlob = await this.captureVideoFrame();
            this.showProgress(50);

            // Prepare verification request
            const formData = new FormData();
            formData.append('image', imageBlob, 'exit-verification.jpg');
            this.showProgress(70);

            // Make verification API call
            const response = await fetch('https://ientrada.raccoon-ai.io/api/verify_face', {
                method: 'POST',
                headers: {
                    'API': this.userData.apiKey,
                    'user': this.userData.username,
                    'other': 'o', // 'o' for exit
                    'userlat': this.userLocation?.lat || '',
                    'userlon': this.userLocation?.lon || ''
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
            console.error('Exit verification error:', error);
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
            canvas.toBlob(resolve, 'image/jpeg', 0.85);
        });
    }

    /**
     * Handle verification result for exit
     */
    async handleVerificationResult(result) {
        console.log('Exit verification result:', result);

        if (result.msg === "Verification Success.") {
            if (result.msg2 && result.msg2.includes("not Entered yet")) {
                // User should be on entry page
                await this.handleWrongPageScenario('entry');
            } else {
                // Successful exit verification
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
        this.updateStatus('fas fa-exchange-alt', 'Wrong Page Detected', 'You should use the entry page');

        const result = await Swal.fire({
            title: 'Wrong Verification Page',
            text: `It looks like you haven't entered yet. Would you like to switch to the ${correctPage} page?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#48bb78',
            cancelButtonColor: '#6c757d',
            confirmButtonText: `Go to ${correctPage.charAt(0).toUpperCase() + correctPage.slice(1)}`,
            cancelButtonText: 'Stay Here'
        });

        if (result.isConfirmed) {
            const targetPage = correctPage === 'entry' ? 'in.html' : 'out.html';
            window.location.href = targetPage;
        } else {
            // Reset system for another attempt
            setTimeout(() => {
                this.resetSystem();
            }, 2000);
        }
    }

    /**
     * Handle successful exit verification
     */
    handleSuccessfulVerification(result) {
        this.updateStatus('fas fa-check-circle', 'Exit Approved', 'Have a great day! Redirecting...');
        
        // Play success sound (optional)
        this.playNotificationSound('success');

        // Show exit message
        this.showExitConfirmation(result.user);

        // Redirect to results page
        setTimeout(() => {
            const params = new URLSearchParams({
                userName: result.user || 'Unknown',
                type: 'exit',
                sp_msg: result.sp_msg || ''
            });
            window.location.href = `result.html?${params.toString()}`;
        }, 2000);
    }

    /**
     * Show exit confirmation
     */
    showExitConfirmation(userName) {
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        Swal.fire({
            title: 'Exit Confirmed',
            html: `
                <div style="text-align: center; padding: 1rem;">
                    <i class="fas fa-door-open" style="font-size: 3rem; color: #ff6b6b; margin-bottom: 1rem;"></i>
                    <h3 style="margin-bottom: 1rem;">Goodbye ${userName}!</h3>
                    <p style="color: #6b7280; margin-bottom: 0.5rem;">Exit recorded at ${timeStr}</p>
                    <p style="color: #6b7280;">Have a wonderful day!</p>
                </div>
            `,
            icon: null,
            confirmButtonColor: '#ff6b6b',
            confirmButtonText: 'Continue',
            timer: 3000,
            timerProgressBar: true,
            allowOutsideClick: false
        });
    }

    /**
     * Handle verification failure
     */
    handleVerificationFailure(result) {
        let errorMessage = 'Please try again';
        let errorIcon = 'fas fa-exclamation-circle';
        let shouldRetry = true;

        switch (result.msg) {
            case "Face Not Detected.":
            case "Ohh. Face Not Detected.":
                errorMessage = 'Position your face clearly in the guide circle';
                errorIcon = 'fas fa-user-circle';
                break;
            case "Ohh. This user is not registered.":
                errorMessage = 'User not registered in the system';
                errorIcon = 'fas fa-user-slash';
                shouldRetry = false;
                break;
            case "Location error.":
                errorMessage = 'Location verification failed - still processing exit';
                errorIcon = 'fas fa-map-marker-alt';
                break;
            default:
                errorMessage = result.msg || 'Exit verification failed';
        }

        this.updateStatus(errorIcon, 'Verification Failed', errorMessage);
        
        // Play error sound (optional)
        this.playNotificationSound('error');

        if (shouldRetry) {
            // Reset after delay for retry
            setTimeout(() => {
                this.resetSystem();
            }, 2500);
        } else {
            // Show help options
            setTimeout(() => {
                this.showHelpOptions();
            }, 3000);
        }
    }

    /**
     * Show help options for unregistered users or persistent failures
     */
    showHelpOptions() {
        Swal.fire({
            title: 'Need Help?',
            text: 'If you continue to have issues, you can report the problem or contact support.',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#667eea',
            cancelButtonColor: '#6c757d',
            confirmButtonText: 'Report Issue',
            cancelButtonText: 'Try Again'
        }).then((result) => {
            if (result.isConfirmed) {
                window.open('https://forms.office.com/r/9tpUWvQAq4', '_blank');
            }
            this.resetSystem();
        });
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
                userMessage = 'Failed to initialize exit system';
                shouldRedirect = true;
                break;
            case 'SESSION_ERROR':
                userMessage = 'Invalid session. Please log in again';
                shouldRedirect = true;
                break;
            case 'CAMERA_ERROR':
                userMessage = 'Camera access required for exit verification';
                break;
            case 'DETECTION_ERROR':
                userMessage = 'Face detection system error';
                break;
            case 'VERIFICATION_ERROR':
                userMessage = 'Exit verification service temporarily unavailable';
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
        this.retryCount = 0;
        this.updateStatus('fas fa-sign-out-alt', 'Exit System Ready', 'Position your face in the guide circle');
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
        try {
            const audio = new Audio();
            audio.src = type === 'success' ? 'sounds/exit-success.mp3' : 'sounds/error.mp3';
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
        if (this.locationCheckInterval) {
            clearInterval(this.locationCheckInterval);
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

// Initialize the exit system when page loads
document.addEventListener('DOMContentLoaded', () => {
    // Wait for face-api to load if not already available
    if (typeof faceapi !== 'undefined') {
        window.exitSystem = new ExitVerificationSystem();
    } else {
        // Wait for face-api to load
        const checkFaceAPI = setInterval(() => {
            if (typeof faceapi !== 'undefined') {
                clearInterval(checkFaceAPI);
                window.exitSystem = new ExitVerificationSystem();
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
        if (window.exitSystem) {
            window.exitSystem.detectionActive = false;
        }
    } else {
        // Page is visible, resume detection
        if (window.exitSystem && !window.exitSystem.isProcessing) {
            window.exitSystem.detectionActive = true;
        }
    }
});

// Handle window beforeunload
window.addEventListener('beforeunload', () => {
    if (window.exitSystem) {
        window.exitSystem.cleanup();
    }
});

// Handle network status changes
window.addEventListener('online', () => {
    if (window.exitSystem && !window.exitSystem.isProcessing) {
        window.exitSystem.updateStatus('fas fa-wifi', 'Connection Restored', 'Exit system ready');
        setTimeout(() => {
            window.exitSystem.resetSystem();
        }, 1000);
    }
});

window.addEventListener('offline', () => {
    if (window.exitSystem) {
        window.exitSystem.updateStatus('fas fa-wifi-slash', 'Connection Lost', 'Please check your internet connection');
        window.exitSystem.detectionActive = false;
    }
});