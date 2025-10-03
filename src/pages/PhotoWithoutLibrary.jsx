// import { Button } from "@/components/ui/button"

// export function PhotoWithoutLibrary() {
//   return (
//     <div className="p-8">
//       <div className="max-w-4xl mx-auto space-y-8">
//         <div>
//           <h1 className="text-3xl font-bold text-foreground mb-2">Photo Without Library</h1>
//           <p className="text-muted-foreground">Manage and track all enquiries</p>
//         </div>
        
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//           <div className="p-6 border rounded-lg bg-card">
//             <h3 className="text-lg font-semibold mb-4">Recent Enquiries</h3>
//             <div className="space-y-3">
//               <div className="flex items-center justify-between p-3 border rounded-lg">
//                 <div>
//                   <p className="font-medium">Product Inquiry</p>
//                   <p className="text-sm text-muted-foreground">john@example.com</p>
//                 </div>
//                 <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">New</span>
//               </div>
//               <div className="flex items-center justify-between p-3 border rounded-lg">
//                 <div>
//                   <p className="font-medium">Support Request</p>
//                   <p className="text-sm text-muted-foreground">sarah@example.com</p>
//                 </div>
//                 <span className="text-sm bg-yellow-100 text-yellow-800 px-2 py-1 rounded">Pending</span>
//               </div>
//               <div className="flex items-center justify-between p-3 border rounded-lg">
//                 <div>
//                   <p className="font-medium">Partnership</p>
//                   <p className="text-sm text-muted-foreground">mike@company.com</p>
//                 </div>
//                 <span className="text-sm bg-green-100 text-green-800 px-2 py-1 rounded">Resolved</span>
//               </div>
//             </div>
//           </div>
          
//           <div className="p-6 border rounded-lg bg-card">
//             <h3 className="text-lg font-semibold mb-4">Enquiry Statistics</h3>
//             <div className="space-y-4">
//               <div className="flex justify-between items-center">
//                 <span>Total Enquiries</span>
//                 <span className="font-semibold">156</span>
//               </div>
//               <div className="flex justify-between items-center">
//                 <span>New This Week</span>
//                 <span className="font-semibold">23</span>
//               </div>
//               <div className="flex justify-between items-center">
//                 <span>Resolved</span>
//                 <span className="font-semibold">134</span>
//               </div>
//               <div className="flex justify-between items-center">
//                 <span>Pending</span>
//                 <span className="font-semibold">22</span>
//               </div>
//             </div>
//           </div>
//         </div>
        
//         <div className="flex gap-4">
//           <Button>Add New Enquiry</Button>
//           <Button variant="outline">Export List</Button>
//           <Button variant="outline">Filter Enquiries</Button>
//         </div>
//       </div>
//     </div>
//   )
// }


import React, { useRef, useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";

// ==================== CAMERA SERVICE MODULE ====================
const CameraService = {
  // Check camera availability
  async checkAvailability() {
    try {
      // First check if enumerateDevices is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
        return { available: false, devices: [], error: new Error('enumerateDevices not supported') };
      }

      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(device => device.kind === 'videoinput');
      
      // If no devices found, try to get user media to trigger permission request
      if (videoDevices.length === 0) {
        try {
          // This will trigger permission request and might reveal hidden devices
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          CameraService.stopStream(stream); // Stop immediately
          
          // Try enumerateDevices again after permission
          const devicesAfterPermission = await navigator.mediaDevices.enumerateDevices();
          const videoDevicesAfterPermission = devicesAfterPermission.filter(device => device.kind === 'videoinput');
          
          return { 
            available: videoDevicesAfterPermission.length > 0, 
            devices: videoDevicesAfterPermission 
          };
        } catch (permissionErr) {
          // Permission denied or no camera
          return { 
            available: false, 
            devices: [], 
            error: permissionErr 
          };
        }
      }
      
      return { available: true, devices: videoDevices };
    } catch (err) {
      console.error("Error checking camera availability:", err);
      return { available: false, devices: [], error: err };
    }
  },

  // Check browser support
  isSupported() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  },

  // Get camera stream
  async getStream(constraints = {}) {
    const defaultConstraints = {
      video: { 
        width: { ideal: 640 },
        height: { ideal: 480 },
        facingMode: 'user'
      }
    };
    
    return await navigator.mediaDevices.getUserMedia({
      ...defaultConstraints,
      ...constraints
    });
  },

  // Stop camera stream
  stopStream(stream) {
    if (stream && stream.getTracks) {
      stream.getTracks().forEach(track => track.stop());
    }
  },

  // Parse error messages
  getErrorMessage(error) {
    const errorMap = {
      'NotAllowedError': 'Camera access denied. Please allow camera permissions and refresh the page.',
      'NotFoundError': 'No camera device found. Please connect a camera and try again.',
      'NotReadableError': 'Camera is already in use by another application.',
      'OverconstrainedError': 'Camera constraints cannot be satisfied.',
      'SecurityError': 'Camera access blocked due to security restrictions.'
    };
    
    return errorMap[error.name] || 'Failed to access camera. Please check your camera connection.';
  }
};

// ==================== CAMERA HOOK MODULE ====================
const useCamera = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [state, setState] = useState({
    isLoading: false,
    isActive: false,
    error: null,
    stream: null
  });

  const updateState = useCallback((updates) => {
    setState(prev => ({ ...prev, ...updates }));
  }, []);

  const initializeCamera = useCallback(async () => {
    updateState({ isLoading: true, error: null });

    try {
      // Check browser support
      if (!CameraService.isSupported()) {
        const error = new Error('Camera access is not supported in this browser.');
        updateState({ 
          isLoading: false, 
          isActive: false, 
          error: CameraService.getErrorMessage(error),
          stream: null 
        });
        return null;
      }

      // Check camera availability
      const { available, error } = await CameraService.checkAvailability();
      if (!available) {
        const errorMessage = error ? CameraService.getErrorMessage(error) : 'No camera device found on this device.';
        updateState({ 
          isLoading: false, 
          isActive: false, 
          error: errorMessage,
          stream: null 
        });
        return null;
      }

      // Get camera stream
      const stream = await CameraService.getStream();
      updateState({ 
        isLoading: false, 
        isActive: true, 
        stream,
        error: null 
      });

      return stream;
    } catch (err) {
      console.error('Camera initialization error:', err);
      const errorMessage = CameraService.getErrorMessage(err);
      updateState({ 
        isLoading: false, 
        isActive: false, 
        error: errorMessage,
        stream: null 
      });
      return null; // Return null instead of throwing
    }
  }, [updateState]);

  const stopCamera = useCallback(() => {
    if (state.stream) {
      CameraService.stopStream(state.stream);
    }
    updateState({ 
      isActive: false, 
      stream: null,
      error: null 
    });
  }, [state.stream, updateState]);

  const retryCamera = useCallback(async () => {
    stopCamera();
    // Small delay to ensure cleanup is complete
    setTimeout(async () => {
      try {
        await initializeCamera();
      } catch (err) {
        console.error('Retry camera failed:', err);
      }
    }, 100);
  }, [stopCamera, initializeCamera]);

  return {
    videoRef,
    canvasRef,
    ...state,
    initializeCamera,
    stopCamera,
    retryCamera
  };
};

// ==================== PHOTO CAPTURE MODULE ====================
const usePhotoCapture = (camera) => {
  const [photos, setPhotos] = useState([]);
  const [currentPhoto, setCurrentPhoto] = useState(null);

  const capturePhoto = useCallback(() => {
    const canvas = camera.canvasRef.current;
    const video = camera.videoRef.current;
    
    if (!canvas || !video || !camera.isActive) {
      console.warn('Camera not ready for capture');
      return null;
    }

    try {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      const dataUrl = canvas.toDataURL("image/png");
      const timestamp = new Date().toISOString();
      
      const photoData = {
        id: timestamp,
        dataUrl,
        timestamp,
        width: canvas.width,
        height: canvas.height
      };

      setCurrentPhoto(photoData);
      setPhotos(prev => [photoData, ...prev]);
      
      return photoData;
    } catch (err) {
      console.error('Error capturing photo:', err);
      return null;
    }
  }, [camera]);

  const downloadPhoto = useCallback((photo = currentPhoto) => {
    if (!photo) return;
    
    const link = document.createElement('a');
    link.download = `photo-${photo.timestamp}.png`;
    link.href = photo.dataUrl;
    link.click();
  }, [currentPhoto]);

  const clearPhoto = useCallback(() => {
    setCurrentPhoto(null);
  }, []);

  const clearAllPhotos = useCallback(() => {
    setPhotos([]);
    setCurrentPhoto(null);
  }, []);

  return {
    photos,
    currentPhoto,
    capturePhoto,
    downloadPhoto,
    clearPhoto,
    clearAllPhotos
  };
};

// ==================== MAIN COMPONENT ====================
export function PhotoWithoutLibrary() {
  const camera = useCamera();
  const photoCapture = usePhotoCapture(camera);

  // Initialize camera on mount
  useEffect(() => {
    camera.initializeCamera();

    return () => {
      camera.stopCamera();
    };
  }, []);

  // Update video element when stream is available
  useEffect(() => {
    if (camera.stream && camera.videoRef.current) {
      camera.videoRef.current.srcObject = camera.stream;
    }
  }, [camera.stream]);

  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Photo Without Library</h1>
          <p className="text-muted-foreground">Modular camera system with professional architecture</p>
        </div>

        <div className="flex flex-col items-center space-y-6">
          {/* Loading State Module */}
          {camera.isLoading && (
            <div className="flex flex-col items-center space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              <p className="text-muted-foreground">Initializing camera...</p>
            </div>
          )}

          {/* Error State Module */}
          {camera.error && (
            <div className="text-center space-y-4 p-6 border border-destructive/20 rounded-lg bg-destructive/5">
              <div className="text-destructive text-lg font-semibold">
                Camera Access Error
              </div>
              <p className="text-muted-foreground">{camera.error}</p>
              <div className="space-y-2">
                <Button onClick={camera.retryCamera} variant="outline">
                  🔄 Retry Camera Access
                </Button>
                <p className="text-sm text-muted-foreground">
                  Make sure to allow camera permissions when prompted
                </p>
              </div>
            </div>
          )}

          {/* Camera Feed Module */}
          {camera.isActive && !camera.error && (
            <>
              <div className="relative">
                <video 
                  ref={camera.videoRef} 
                  autoPlay 
                  playsInline
                  className="rounded-lg shadow-lg w-full max-w-md"
                />
                <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded text-sm">
                  📹 Live
                </div>
              </div>
              
              <div className="flex gap-4">
                <Button 
                  onClick={photoCapture.capturePhoto}
                  className="bg-primary hover:bg-primary/90"
                  size="lg"
                >
                  📸 Capture Photo
                </Button>
                <Button 
                  onClick={camera.stopCamera}
                  variant="outline"
                  size="lg"
                >
                  ⏹️ Stop Camera
                </Button>
              </div>
            </>
          )}

          {/* Hidden Canvas for Photo Processing */}
          <canvas ref={camera.canvasRef} className="hidden" />

          {/* Photo Display Module */}
          {photoCapture.currentPhoto && (
            <div className="text-center space-y-4">
              <h3 className="text-xl font-semibold">Captured Photo</h3>
              <div className="relative">
                <img 
                  src={photoCapture.currentPhoto.dataUrl} 
                  alt="Captured" 
                  className="rounded-lg shadow-lg w-full max-w-md mx-auto"
                />
                <div className="absolute top-2 right-2 bg-blue-500 text-white px-2 py-1 rounded text-sm">
                  📷 Captured
                </div>
              </div>
              <div className="flex gap-4 justify-center">
                <Button 
                  onClick={() => photoCapture.downloadPhoto()}
                  variant="outline"
                >
                  💾 Download
                </Button>
                <Button 
                  onClick={photoCapture.clearPhoto}
                  variant="outline"
                >
                  🗑️ Clear
                </Button>
              </div>
            </div>
          )}

          {/* Photo Gallery Module */}
          {photoCapture.photos.length > 0 && (
            <div className="w-full">
              <h3 className="text-lg font-semibold mb-4">Photo Gallery ({photoCapture.photos.length})</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {photoCapture.photos.slice(0, 8).map((photo) => (
                  <div key={photo.id} className="relative group">
                    <img 
                      src={photo.dataUrl} 
                      alt={`Photo ${photo.id}`}
                      className="w-full h-24 object-cover rounded-lg shadow-md"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                      <Button 
                        onClick={() => photoCapture.downloadPhoto(photo)}
                        size="sm"
                        variant="secondary"
                      >
                        💾
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              {photoCapture.photos.length > 8 && (
                <p className="text-sm text-muted-foreground mt-2">
                  Showing first 8 photos. Total: {photoCapture.photos.length}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Status Dashboard Module */}
        {!camera.error && !camera.isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 border rounded-lg bg-card">
              <h3 className="text-lg font-semibold mb-4">Camera Status</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Camera:</span>
                  <span className={camera.isActive ? "text-green-600" : "text-red-600"}>
                    {camera.isActive ? "✅ Active" : "❌ Inactive"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Permissions:</span>
                  <span className={camera.isActive ? "text-green-600" : "text-yellow-600"}>
                    {camera.isActive ? "✅ Granted" : "⚠️ Required"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Photos:</span>
                  <span className="text-blue-600">
                    📷 {photoCapture.photos.length}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="p-6 border rounded-lg bg-card">
              <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <Button 
                  onClick={camera.isActive ? camera.stopCamera : camera.initializeCamera}
                  variant="outline"
                  className="w-full"
                >
                  {camera.isActive ? "⏹️ Stop Camera" : "▶️ Start Camera"}
                </Button>
                <Button 
                  onClick={photoCapture.clearAllPhotos}
                  variant="outline"
                  className="w-full"
                  disabled={photoCapture.photos.length === 0}
                >
                  🗑️ Clear All Photos
                </Button>
              </div>
            </div>
            
            <div className="p-6 border rounded-lg bg-card">
              <h3 className="text-lg font-semibold mb-4">Instructions</h3>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>• Allow camera permissions when prompted</p>
                <p>• Ensure good lighting for better photos</p>
                <p>• Click "Capture Photo" to take a picture</p>
                <p>• Download or clear captured photos</p>
                <p>• Use gallery to manage multiple photos</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

