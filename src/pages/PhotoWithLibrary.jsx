import React, { useRef, useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";

export function PhotoWithLibrary() {
  const video_ref = useRef(null);
  const canvas_ref = useRef(null);
  const file_input_ref = useRef(null);
  const [captured_image, setCapturedImage] = useState(null);
  const [camera_error, setCameraError] = useState(null);
  const [is_capturing, setIsCapturing] = useState(false);
  const [is_camera_active, setIsCameraActive] = useState(false);
  const [is_uploading, setIsUploading] = useState(false);
  const [stream, setStream] = useState(null);

  // Check if we're on HTTPS or localhost
  const is_secure_context = () => {
    const is_secure = window.isSecureContext || 
           window.location.protocol === 'https:' || 
           window.location.hostname === 'localhost' || 
           window.location.hostname === '127.0.0.1' ||
           window.location.hostname === '192.168.29.97';
    
    // console.log('Security context check:', {
    //   isSecureContext: window.isSecureContext,
    //   protocol: window.location.protocol,
    //   hostname: window.location.hostname,
    //   result: is_secure
    // });
    
    return is_secure;
  };

  // Check camera support with detailed logging
  const check_camera_support = () => {
    // console.log('Checking camera support...');
    
    // Check for navigator
    if (!navigator) {
      // console.log('Navigator not available');
      return { supported: false, reason: 'Navigator not available' };
    }
    
    // Check for mediaDevices
    if (!navigator.mediaDevices) {
      // console.log('MediaDevices not available');
      return { supported: false, reason: 'MediaDevices API not available' };
    }
    
    // Check for getUserMedia
    if (!navigator.mediaDevices.getUserMedia) {
      // console.log('getUserMedia not available');
      return { supported: false, reason: 'getUserMedia not available' };
    }
    
    // Check secure context
    if (!is_secure_context()) {
      // console.log('Not in secure context');
      return { supported: false, reason: 'HTTPS_REQUIRED' };
    }
    
    // console.log('Camera support check passed');
    return { supported: true, reason: null };
  };

  // Start camera
  const start_camera = useCallback(async () => {
    try {
      setCameraError(null);
      setIsCapturing(false);

      // Check camera support first
      const support_check = check_camera_support();
      if (!support_check.supported) {
        throw new Error(support_check.reason);
      }

      // console.log('Requesting camera access...');
      
      // Try different constraint combinations
      const constraint_options = [
        { video: true },
        { video: { facingMode: 'user' } },
        { video: { facingMode: 'environment' } },
        { 
          video: { 
            width: { ideal: 1280, min: 640 },
            height: { ideal: 720, min: 480 },
            facingMode: 'user'
          } 
        }
      ];

      let media_stream = null;
      let last_error = null;

      for (let i = 0; i < constraint_options.length; i++) {
        try {
          // console.log(`Trying camera constraint ${i + 1}:`, constraint_options[i]);
          media_stream = await navigator.mediaDevices.getUserMedia(constraint_options[i]);
          // console.log(`Camera access granted with constraint ${i + 1}`);
          break;
        } catch (error) {
          // console.log(`Constraint ${i + 1} failed:`, error.name, error.message);
          last_error = error;
        }
      }

      if (!media_stream) {
        throw last_error || new Error('No camera access available');
      }

      setStream(media_stream);
      
      if (video_ref.current) {
        video_ref.current.srcObject = media_stream;
        video_ref.current.play();
        setIsCameraActive(true);
      }
      
      // console.log('Camera started successfully');
    } catch (error) {
      console.error('Camera error:', error);
      
      let error_message = 'Camera access failed. ';
      
      if (error.message === 'HTTPS_REQUIRED') {
        error_message = 'Camera access requires HTTPS or localhost. Please use HTTPS or access via localhost.';
      } else if (error.message === 'Navigator not available') {
        error_message = 'Browser navigator not available. Please refresh the page.';
      } else if (error.message === 'MediaDevices API not available') {
        error_message = 'MediaDevices API not available. Please use a modern browser like Chrome, Firefox, or Safari.';
      } else if (error.message === 'getUserMedia not available') {
        error_message = 'getUserMedia not available. Please use a modern browser or try updating your browser.';
      } else if (error.name === 'NotFoundError') {
        error_message += 'No camera device found. Please check if your camera is connected.';
      } else if (error.name === 'NotAllowedError') {
        error_message += 'Camera permission denied. Please allow camera access and refresh the page.';
      } else if (error.name === 'NotReadableError') {
        error_message += 'Camera is already in use by another application.';
      } else {
        error_message += 'Please check your camera permissions.';
      }
      
      setCameraError(error_message);
    }
  }, []);

  // Stop camera
  const stop_camera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
      setIsCameraActive(false);
    }
  }, [stream]);

  // Capture photo
  const capture_photo = useCallback(() => {
    if (video_ref.current && canvas_ref.current) {
      setIsCapturing(true);
      
      const video = video_ref.current;
      const canvas = canvas_ref.current;
      const context = canvas.getContext('2d');
      
      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      // Draw video frame to canvas
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Convert canvas to image data URL
      const image_data_url = canvas.toDataURL('image/jpeg', 0.9);
      setCapturedImage(image_data_url);
      
      // console.log('Photo captured successfully!');
      setIsCapturing(false);
    } else {
      console.error('Video or canvas ref is null');
      setCameraError('Camera not ready. Please start the camera first.');
      setIsCapturing(false);
    }
  }, []);

  // Upload photo
  const upload_photo = useCallback(async () => {
    if (!captured_image) return;

    setIsUploading(true);
    try {
      // Convert data URL to blob
      const response = await fetch(captured_image);
      const blob = await response.blob();
      
      // Create form data
      const form_data = new FormData();
      form_data.append('photo', blob, 'captured_photo.jpg');
      
      // Here you would typically send to your backend
      // For now, we'll just simulate the upload
      // console.log('Uploading photo...', form_data);
      
      // Simulate upload delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // console.log('Photo uploaded successfully!');
      alert('Photo uploaded successfully!');
      
    } catch (error) {
      console.error('Upload error:', error);
      setCameraError('Failed to upload photo. Please try again.');
    } finally {
      setIsUploading(false);
    }
  }, [captured_image]);

  // Handle file input
  const handle_file_upload = useCallback((event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setCapturedImage(e.target.result);
        setCameraError(null);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const retake_photo = () => {
    setCapturedImage(null);
    setCameraError(null);
  };

  // Debug information
  const debug_info = {
    userAgent: navigator.userAgent,
    isSecureContext: window.isSecureContext,
    protocol: window.location.protocol,
    hostname: window.location.hostname,
    hasNavigator: !!navigator,
    hasMediaDevices: !!navigator?.mediaDevices,
    hasGetUserMedia: !!navigator?.mediaDevices?.getUserMedia,
    supportCheck: check_camera_support()
  };

  return (
    <div className="flex flex-col items-center p-8 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-foreground mb-2">Live Photo Capture</h1>
        <p className="text-muted-foreground">Take a photo using your camera or upload from device</p>
      </div>

      {/* Debug information */}
      <div className="w-full max-w-2xl p-4 border border-gray-200 rounded-lg bg-gray-50 text-xs">
        <details>
          <summary className="cursor-pointer font-semibold text-gray-700">Debug Information (Click to expand)</summary>
          <pre className="mt-2 text-left overflow-auto">
            {JSON.stringify(debug_info, null, 2)}
          </pre>
        </details>
      </div>

      {/* Hidden canvas for image capture */}
      <canvas 
        ref={canvas_ref} 
        style={{ display: 'none' }}
      />

      {camera_error ? (
        <div className="text-center space-y-4">
          <div className="p-4 border border-red-200 rounded-lg bg-red-50 text-red-700">
            <p className="font-semibold">Camera Error</p>
            <p className="text-sm">{camera_error}</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={start_camera} variant="outline">
              Try Camera Again
            </Button>
            <Button onClick={() => file_input_ref.current?.click()} variant="outline">
              Upload from Device
            </Button>
          </div>
        </div>
      ) : !is_camera_active ? (
        <div className="text-center space-y-4">
          <div className="p-4 border border-gray-200 rounded-lg bg-gray-50 text-gray-700">
            <p className="font-semibold">Camera Ready</p>
            <p className="text-sm">Choose how you want to capture your photo</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={start_camera} className="flex-1">
              Start Camera
            </Button>
            <Button 
              onClick={() => file_input_ref.current?.click()} 
              variant="outline" 
              className="flex-1"
            >
              Upload from Device
            </Button>
          </div>
        </div>
      ) : !captured_image ? (
        <div className="space-y-4">
          <div className="relative">
            <video
              ref={video_ref}
              autoPlay
              playsInline
              muted
              className="rounded-lg shadow-lg border w-full max-w-2xl"
              style={{ maxHeight: '600px' }}
            />
          </div>
          
          <div className="flex gap-2 max-w-2xl">
            <Button 
              onClick={capture_photo} 
              disabled={is_capturing}
              className="flex-1"
            >
              {is_capturing ? "Capturing..." : "Capture Photo"}
            </Button>
            <Button 
              onClick={stop_camera} 
              variant="outline"
              className="flex-1"
            >
              Stop Camera
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-2">Captured Photo</h3>
            <img 
              src={captured_image} 
              alt="Captured" 
              className="rounded-lg shadow-lg border max-w-full h-auto"
            />
          </div>
          <div className="flex gap-2 max-w-2xl">
            <Button onClick={retake_photo} variant="outline" className="flex-1">
              Retake Photo
            </Button>
            <Button 
              onClick={upload_photo} 
              disabled={is_uploading}
              className="flex-1"
            >
              {is_uploading ? "Uploading..." : "Upload Photo"}
            </Button>
            <Button onClick={capture_photo} className="flex-1">
              Capture Another
            </Button>
          </div>
        </div>
      )}

      {/* Hidden file input */}
      <input
        ref={file_input_ref}
        type="file"
        accept="image/*"
        onChange={handle_file_upload}
        style={{ display: 'none' }}
      />
    </div>
  );
}

