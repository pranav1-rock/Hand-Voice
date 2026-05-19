import { useState, useEffect, useRef } from "react";
import { Camera, Maximize, AlertCircle, RefreshCw } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { FilesetResolver, HandLandmarker, DrawingUtils } from "@mediapipe/tasks-vision";

interface WebcamFeedProps {
  onGesture?: (gesture: string) => void;
  appMode?: "Browser" | "Media" | "Presentation";
}

export function WebcamFeed({ onGesture, appMode = "Browser" }: WebcamFeedProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>("");
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const lastVideoTimeRef = useRef<number>(-1);
  const isDetectingRef = useRef<boolean>(false);

  // Initialize MediaPipe
  useEffect(() => {
    let isMounted = true;
    const initMediaPipe = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
        );
        const landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "CPU"
          },
          runningMode: "VIDEO",
          numHands: 2,
          minHandDetectionConfidence: 0.7,
          minHandPresenceConfidence: 0.7,
          minTrackingConfidence: 0.7
        });
        if (isMounted) {
          handLandmarkerRef.current = landmarker;
        }
      } catch (err) {
        console.error("Failed to initialize MediaPipe:", err);
      }
    };
    initMediaPipe();
    return () => {
      isMounted = false;
      if (handLandmarkerRef.current) {
        handLandmarkerRef.current.close();
      }
    };
  }, []);

  const isMountedRef = useRef<boolean>(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const startCamera = async (deviceId?: string) => {
    try {
      const targetDeviceId = deviceId || selectedDeviceId;
      
      const constraints: MediaStreamConstraints = {
        video: targetDeviceId 
          ? { deviceId: { exact: targetDeviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }
          : { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" }
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      if (!isMountedRef.current) {
         stream.getTracks().forEach(t => t.stop());
         return;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        try {
          await videoRef.current.play();
        } catch (playError: any) {
          if (playError.name !== 'AbortError') {
             console.error("Play error:", playError);
          }
        }
        if (isMountedRef.current) {
           setHasPermission(true);
           setError(null);
           
           try {
             const devices = await navigator.mediaDevices.enumerateDevices();
             const videoInputs = devices.filter(device => {
               if (device.kind !== 'videoinput') return false;
               const label = device.label.toLowerCase();
               if (label.includes('one plus') || label.includes('oneplus') || label.includes('9rt') || label.includes('continuity') || label.includes('iphone') || label.includes('ipad')) {
                 return false;
               }
               return true;
             });
             setVideoDevices(videoInputs);
             
             if (!deviceId && !selectedDeviceId && videoInputs.length > 0) {
               const builtIn = videoInputs.find(d => {
                 const l = d.label.toLowerCase();
                 return l.includes('built-in') || l.includes('facetime') || l.includes('integrated') || l.includes('webcam');
               });
               
               const idealDeviceId = builtIn ? builtIn.deviceId : videoInputs[0].deviceId;
               setSelectedDeviceId(idealDeviceId);
               
               // Check if the current stream is from what we want
               const currentTrack = stream.getVideoTracks()[0];
               const currentDeviceId = currentTrack?.getSettings().deviceId;
               
               if (idealDeviceId && currentDeviceId !== idealDeviceId) {
                 // Restart with the preferred camera
                 currentTrack.stop();
                 startCamera(idealDeviceId);
                 return;
               }
             }
           } catch (e) {
             console.error("Error refreshing devices", e);
           }
        }
      }
    } catch (err: any) {
      if (isMountedRef.current) {
         console.error("Camera access error:", err);
         setHasPermission(false);
         setError("Camera access denied or hardware not found. Please allow camera permissions.");
      }
    }
  };

  useEffect(() => {
    startCamera();
    
    return () => {
      // Cleanup stream
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(t => t.stop());
        videoRef.current.srcObject = null;
      }
    };
  }, []);

  const handleDeviceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newDeviceId = e.target.value;
    setSelectedDeviceId(newDeviceId);
    // Cleanup old stream
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(t => t.stop());
    }
    startCamera(newDeviceId);
  };

  // Simple hardcoded geometry for detecting gestures
  const detectGestureFromLandmarks = (landmarks: any[]) => {
    if (!landmarks || landmarks.length < 21) return 'Unknown';
    
    // Tips
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const middleTip = landmarks[12];
    const ringTip = landmarks[16];
    const pinkyTip = landmarks[20];

    // MCPs (base of fingers)
    const indexMcp = landmarks[5];
    const middleMcp = landmarks[9];
    const ringMcp = landmarks[13];
    const pinkyMcp = landmarks[17];

    const dist = (p1: any, p2: any) => Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));

    const isIndexExtended = indexTip.y < indexMcp.y;
    const isMiddleExtended = middleTip.y < middleMcp.y;
    const isRingExtended = ringTip.y < ringMcp.y;
    const isPinkyExtended = pinkyTip.y < pinkyMcp.y;
    
    let isThumbExtended = false;
    if (thumbTip.x > indexMcp.x + 0.05 || thumbTip.x < indexMcp.x - 0.05) {
        isThumbExtended = true;
    }

    const pinchDist = dist(thumbTip, indexTip);
    
    const isOpenPalm = isIndexExtended && isMiddleExtended && isRingExtended && isPinkyExtended;
    const isSwipe = isIndexExtended && isMiddleExtended && !isRingExtended && !isPinkyExtended;
    const isFist = !isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended;

    // Context-Aware Logic
    if (pinchDist < 0.05) {
      if (appMode === 'Browser') return 'Pinch (Air Click)';
      if (appMode === 'Presentation') return 'Pinch (Laser Pointer)';
      return 'Pinch';
    }
    
    if (isFist) {
      return 'Fist (Pause Cursor)';
    }

    if (isSwipe) {
      if (appMode === 'Browser') return 'Two Fingers (Scroll)';
      if (appMode === 'Media') return 'Swipe (Next/Prev Video)';
      if (appMode === 'Presentation') return 'Swipe (Next/Prev Slide)';
      return 'Two Fingers';
    }

    if (isOpenPalm) {
      if (appMode === 'Media') return 'Open Palm (Play/Pause)';
      return 'Open Palm (Move)';
    }

    if (isThumbExtended && !isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended) {
        if (thumbTip.y < landmarks[2].y) return 'Thumb Up (Vol+)';
        if (thumbTip.y > landmarks[2].y) return 'Thumb Down (Vol-)';
    }

    return 'Tracking...';
  };

  // Prediction loop
  useEffect(() => {
    if (!hasPermission || !canvasRef.current || !videoRef.current) return;
    
    let animationFrameId: number;
    const ctx = canvasRef.current.getContext('2d');
    
    const predictWebcam = async () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || !ctx || !handLandmarkerRef.current) {
         animationFrameId = requestAnimationFrame(predictWebcam);
         return;
      }

      // We only run detection when video has actually progressed
      const startTimeMs = performance.now();
      if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
         animationFrameId = requestAnimationFrame(predictWebcam);
         return;
      }
      
      if (video.currentTime !== lastVideoTimeRef.current) {
        lastVideoTimeRef.current = video.currentTime;
        
        // Match canvas to video dimensions
        if (video.videoWidth > 0 && video.videoHeight > 0 && 
            (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight)) {
           canvas.width = video.videoWidth;
           canvas.height = video.videoHeight;
        }

        const results = await handLandmarkerRef.current.detectForVideo(video, startTimeMs);
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw grid lines to preserve futuristic vibe
        const time = Date.now() / 1000;
        const scanY = (Math.sin(time) * 0.5 + 0.5) * canvas.height;
        ctx.beginPath();
        ctx.moveTo(0, scanY);
        ctx.lineTo(canvas.width, scanY);
        ctx.strokeStyle = 'rgba(0, 242, 255, 0.2)';
        ctx.lineWidth = 1;
        ctx.stroke();

        let currentDetectedGesture = "Scanning...";

        if (results.landmarks && results.landmarks.length > 0) {
          const drawingUtils = new DrawingUtils(ctx);
          for (const landmarks of results.landmarks) {
             drawingUtils.drawConnectors(landmarks, HandLandmarker.HAND_CONNECTIONS, {
               color: 'rgba(0, 242, 255, 0.8)',
               lineWidth: 2
             });
             drawingUtils.drawLandmarks(landmarks, { 
               color: '#00ff9d', 
               lineWidth: 2,
               radius: 3 
             });
          }
          
          currentDetectedGesture = detectGestureFromLandmarks(results.landmarks[0]);
          
          // Dispatch virtual cursor event
          const indexFingerTip = results.landmarks[0][8]; // Index finger tip
          if (indexFingerTip) {
            window.dispatchEvent(new CustomEvent('handCursorMove', {
              detail: {
                x: 1 - indexFingerTip.x, // mirror horizontally
                y: indexFingerTip.y,
                gesture: currentDetectedGesture
              }
            }));
          }
        } else {
          currentDetectedGesture = "No Hand Detected";
        }
        
        if (onGesture) {
           onGesture(currentDetectedGesture);
        }
      }
      
      animationFrameId = requestAnimationFrame(predictWebcam);
    }
    
    predictWebcam();
    return () => cancelAnimationFrame(animationFrameId);
  }, [hasPermission, onGesture, appMode]);

  return (
    <div className="relative overflow-hidden group w-full h-full flex flex-col justify-center items-center rounded-xl bg-black">
      
      {/* Target Corners Overlay */}
      <div className="absolute top-4 left-4 w-6 h-6 border-t-[3px] border-l-[3px] border-accent/50 z-10 rounded-tl-sm pointer-events-none" />
      <div className="absolute top-4 right-4 w-6 h-6 border-t-[3px] border-r-[3px] border-accent/50 z-10 rounded-tr-sm pointer-events-none" />
      <div className="absolute bottom-4 left-4 w-6 h-6 border-b-[3px] border-l-[3px] border-accent/50 z-10 rounded-bl-sm pointer-events-none" />
      <div className="absolute bottom-4 right-4 w-6 h-6 border-b-[3px] border-r-[3px] border-accent/50 z-10 rounded-br-sm pointer-events-none" />

      {/* Status Badge */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 bg-black/60 backdrop-blur border border-white/10 px-3 py-1 rounded-full flex items-center gap-2">
        <div className={cn(
          "w-2 h-2 rounded-full",
          hasPermission ? "bg-accent animate-pulse shadow-[0_0_8px_var(--color-accent)]" : "bg-[#ff3366]"
        )} />
        <span className="text-[10px] font-mono text-text-main font-bold tracking-wide">
          {hasPermission ? "VISION_ENGINE_ACTIVE" : "VISION_ENGINE_OFFLINE"}
        </span>
      </div>

      {hasPermission === false && (
        <div className="flex flex-col items-center justify-center p-6 text-center max-w-sm mx-auto z-10">
          <AlertCircle className="w-12 h-12 text-[#ff3366] mb-4" />
          <p className="text-text-main font-medium mb-2">{error}</p>
          <p className="text-text-dim text-sm mb-6">
            AirPilot AI requires local webcam access to detect hand gestures. The processing happens locally in your browser.
            <br/><br/>
            <strong>Camera access may be blocked in preview mode. Click the button below to open the app in a full window, which usually resolves this issue.</strong>
          </p>
          <div className="flex gap-3">
            <button 
              onClick={startCamera}
              className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-text-main rounded-lg transition-colors font-medium border border-border-main"
            >
              <RefreshCw className="w-4 h-4" />
              Retry Access
            </button>
            <button 
              onClick={() => window.open(window.location.href, '_blank')}
              className="flex items-center gap-2 px-4 py-2 bg-accent/20 hover:bg-accent/30 text-accent rounded-lg transition-colors font-medium border border-accent/40"
            >
              Open App in New Tab
            </button>
          </div>
        </div>
      )}

      {hasPermission !== false && (
        <>
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover rounded-xl"
            playsInline
            muted
          />
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
            width={1280}
            height={720}
          />
        </>
      )}

      {/* Control Overlay (Hover) */}
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-4 z-20">
        
        {videoDevices.length > 0 && (
          <div className="bg-black/80 backdrop-blur rounded-lg p-2 border border-border-main absolute top-4 right-4">
             <select 
                value={selectedDeviceId}
                onChange={handleDeviceChange}
                className="bg-transparent text-xs text-white outline-none cursor-pointer max-w-[150px] truncate"
             >
               {videoDevices.map(device => (
                 <option key={device.deviceId} value={device.deviceId} className="bg-bg-card text-text-main">
                   {device.label || `Camera ${device.deviceId.slice(0, 5)}`}
                 </option>
               ))}
             </select>
          </div>
        )}

        <button className="p-3 bg-black/80 backdrop-blur rounded-full text-white border border-border-main hover:bg-white/10 transition-colors tooltip-trigger relative group/btn">
           <Maximize className="w-5 h-5" />
           <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-black text-xs font-mono px-2 py-1 rounded border border-border-main opacity-0 group-hover/btn:opacity-100 transition-opacity">Fullscreen</span>
        </button>
      </div>

    </div>
  );
}
