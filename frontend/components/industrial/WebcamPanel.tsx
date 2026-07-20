"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Image as ImageIcon, Video as VideoIcon, StopCircle, RefreshCw, AlertTriangle } from "lucide-react";
import { uploadImage, uploadVideo, type Detection, type DetectionResponse } from "@/lib/api";

export function WebcamPanel() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [detections, setDetections] = useState<Detection[]>([]);
  const [fps, setFps] = useState(0);
  const [inferenceTime, setInferenceTime] = useState(0);
  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastIncident, setLastIncident] = useState<{ image_path: string, type: string, confidence: number, timestamp: string } | null>(null);
  const [currentCompliance, setCurrentCompliance] = useState<any>(null);
  const [permissionState, setPermissionState] = useState<"prompt" | "granted" | "denied">("prompt");

  const loopRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(Date.now());
  const framesRef = useRef<number>(0);

  const stopWebcam = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    if (loopRef.current) {
      clearInterval(loopRef.current);
      loopRef.current = null;
    }
    setIsAnalyzing(false);
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setActiveImage(null);
    setError(null);
  };

  const startWebcam = async () => {
    try {
      stopWebcam();
      setError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      setPermissionState("granted");
      setStream(mediaStream);
      
      // Handle camera disconnects
      mediaStream.getVideoTracks()[0].onended = () => {
        setError("Camera disconnected.");
        stopWebcam();
      };

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play();
      }
    } catch (err: any) {
      if (err.name === "NotAllowedError") setPermissionState("denied");
      setError(err.message || "Failed to access webcam");
    }
  };

  const drawDetections = (dets: Detection[], width: number, height: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    dets.forEach((d) => {
      const label = d.class_name;
      const conf = (d.confidence * 100).toFixed(1) + "%";
      
      const [x1, y1, x2, y2] = d.bbox;
      const scaleX = canvas.width / width;
      const scaleY = canvas.height / height;
      
      const rx = x1 * scaleX;
      const ry = y1 * scaleY;
      const rw = (x2 - x1) * scaleX;
      const rh = (y2 - y1) * scaleY;
      
      let color = "#22c55e"; // green
      if (label === "gloves" || label === "safety_vest") color = "#3b82f6"; // blue
      if (label === "none") color = "#ef4444"; // red

      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.strokeRect(rx, ry, rw, rh);
      
      ctx.fillStyle = color;
      ctx.font = "14px Inter, sans-serif";
      const text = `${label} ${conf}`;
      const textWidth = ctx.measureText(text).width;
      ctx.fillRect(rx, ry > 20 ? ry - 22 : ry, textWidth + 8, 22);
      
      ctx.fillStyle = "#fff";
      ctx.fillText(text, rx + 4, ry > 20 ? ry - 6 : ry + 16);
    });
  };

  const analyzeFrame = async (blob: Blob, originalWidth: number, originalHeight: number) => {
    const startTime = Date.now();
    try {
      const data = await uploadImage(blob);
      setDetections(data.detections);
      setCurrentCompliance(data.compliance);
      drawDetections(data.detections, originalWidth, originalHeight);
      
      if (data.compliance?.incident_created && data.compliance.image_path) {
        setLastIncident({
          image_path: data.compliance.image_path,
          type: data.compliance.missing_ppe,
          confidence: data.detections.length > 0 ? Math.max(...data.detections.map((d: any) => d.confidence)) : 0.0,
          timestamp: new Date().toLocaleString()
        });
      }
    } catch (err) {
      console.error("Analysis error:", err);
    } finally {
      setInferenceTime(Date.now() - startTime);
      framesRef.current++;
      const now = Date.now();
      if (now - lastTimeRef.current >= 1000) {
        setFps(framesRef.current);
        framesRef.current = 0;
        lastTimeRef.current = now;
      }
    }
  };

  const toggleAnalysis = () => {
    if (isAnalyzing) {
      if (loopRef.current) clearInterval(loopRef.current);
      setIsAnalyzing(false);
    } else {
      setIsAnalyzing(true);
      loopRef.current = window.setInterval(async () => {
        if (!videoRef.current || !canvasRef.current) return;
        const video = videoRef.current;
        const canvas = canvasRef.current;
        
        if (canvas.width !== video.videoWidth) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
        }

        const tmpCanvas = document.createElement("canvas");
        tmpCanvas.width = video.videoWidth;
        tmpCanvas.height = video.videoHeight;
        const ctx = tmpCanvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(video, 0, 0, tmpCanvas.width, tmpCanvas.height);
          tmpCanvas.toBlob((blob) => {
            if (blob) analyzeFrame(blob, tmpCanvas.width, tmpCanvas.height);
          }, "image/jpeg", 0.8);
        }
      }, 500); 
    }
  };

  const captureFrame = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const tmpCanvas = document.createElement("canvas");
    tmpCanvas.width = video.videoWidth;
    tmpCanvas.height = video.videoHeight;
    const ctx = tmpCanvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0, tmpCanvas.width, tmpCanvas.height);
      const dataUrl = tmpCanvas.toDataURL("image/jpeg");
      setActiveImage(dataUrl);
      if (stream) stopWebcam();
      
      tmpCanvas.toBlob((blob) => {
        if (blob) analyzeFrame(blob, tmpCanvas.width, tmpCanvas.height);
      }, "image/jpeg");
      
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = tmpCanvas.width;
        canvas.height = tmpCanvas.height;
      }
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopWebcam();
    const url = URL.createObjectURL(file);
    setActiveImage(url);
    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = img.width;
        canvas.height = img.height;
      }
      const tmpCanvas = document.createElement("canvas");
      tmpCanvas.width = img.width;
      tmpCanvas.height = img.height;
      const ctx = tmpCanvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        tmpCanvas.toBlob((blob) => {
          if (blob) analyzeFrame(blob, img.width, img.height);
        }, "image/jpeg");
      }
    };
    img.src = url;
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopWebcam();
    try {
      const res = await uploadVideo(file);
      alert(`Video Processed successfully! Violations: ${res.total_violations}`);
    } catch (err) {
      console.error("Video upload error:", err);
      alert("Failed to process video");
    }
  };

  useEffect(() => {
    return () => stopWebcam();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-3xl border border-white/10 bg-[rgba(17,24,39,0.8)] p-6 shadow-2xl backdrop-blur-3xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-white">Live AI Inspector</h2>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={stream ? stopWebcam : startWebcam}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${stream ? "bg-rose-500/20 text-rose-400 hover:bg-rose-500/30" : "bg-blue-600 text-white hover:bg-blue-500"}`}
            >
              {stream ? <><StopCircle className="h-4 w-4" /> Stop</> : <><Camera className="h-4 w-4" /> Start Webcam</>}
            </button>
            {stream && (
              <>
                <button
                  onClick={toggleAnalysis}
                  className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  <RefreshCw className={`h-4 w-4 ${isAnalyzing ? "animate-spin" : ""}`} />
                  {isAnalyzing ? "Pause" : "Analyze"}
                </button>
                <button
                  onClick={captureFrame}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-transparent px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/5"
                >
                  Capture
                </button>
              </>
            )}
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-transparent px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/5">
              <ImageIcon className="h-4 w-4" /> Image
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-transparent px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/5">
              <VideoIcon className="h-4 w-4" /> Video
              <input type="file" accept="video/*" className="hidden" onChange={handleVideoUpload} />
            </label>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
          <div className="relative flex min-h-[500px] w-full items-center justify-center overflow-hidden rounded-2xl bg-black border border-white/10">
            {error && (
              <div className="absolute z-10 flex flex-col items-center gap-2 text-rose-500">
                <AlertTriangle className="h-10 w-10" />
                <p className="text-sm font-semibold">{error}</p>
              </div>
            )}
            {!stream && !activeImage && !error && (
              <div className="flex flex-col items-center gap-3 text-slate-500">
                <Camera className="h-12 w-12 opacity-50" />
                <p className="text-sm font-medium">Camera offline. Click Start Webcam.</p>
              </div>
            )}
            {activeImage && (
              <img src={activeImage} alt="Captured" className="absolute inset-0 h-full w-full object-contain" />
            )}
            <video
              ref={videoRef}
              className={`absolute inset-0 h-full w-full object-contain ${stream && !activeImage ? "block" : "hidden"}`}
              autoPlay
              playsInline
              muted
            />
            <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full object-contain" />
            
            <div className="absolute left-4 top-4 flex gap-2">
              {isAnalyzing && <span className="animate-pulse rounded-lg bg-emerald-500/20 px-2 py-1 text-xs font-bold text-emerald-400 backdrop-blur-md">ANALYZING</span>}
              {fps > 0 && <span className="rounded-lg bg-black/50 px-2 py-1 text-xs font-bold text-white backdrop-blur-md">{fps} FPS</span>}
              {inferenceTime > 0 && <span className="rounded-lg bg-black/50 px-2 py-1 text-xs font-bold text-white backdrop-blur-md">{inferenceTime}ms</span>}
            </div>
          </div>

          <div className="flex flex-col gap-4">
            {lastIncident && (
              <div className="flex flex-col gap-3 rounded-2xl border border-rose-500/50 bg-rose-500/10 p-4 animate-in fade-in slide-in-from-top-4">
                <div className="flex items-center gap-2 text-rose-400">
                  <AlertTriangle className="h-5 w-5" />
                  <h3 className="font-bold">Incident Created</h3>
                </div>
                <div className="flex gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`http://127.0.0.1:8000${lastIncident.image_path}`} alt="Violation" className="h-20 w-20 rounded-lg object-cover border border-rose-500/30" />
                  <div className="flex flex-col gap-1 text-sm text-slate-300">
                    <p><span className="text-slate-400">Violation:</span> <span className="capitalize">{lastIncident.type}</span></p>
                    <p><span className="text-slate-400">Confidence:</span> {(lastIncident.confidence * 100).toFixed(1)}%</p>
                    <p><span className="text-slate-400">Time:</span> {lastIncident.timestamp}</p>
                  </div>
                </div>
              </div>
            )}
            <div className="flex-1 rounded-2xl border border-white/10 bg-white/5 p-4">
              <h3 className="mb-3 text-sm font-semibold text-slate-300">Current Detections</h3>
              <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2">
                {detections.length === 0 ? (
                  <p className="text-xs text-slate-500">No objects detected.</p>
                ) : (
                  detections.map((d, i) => (
                    <div key={i} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-sm">
                      <span className="capitalize text-slate-200">{d.class_name}</span>
                      <span className={d.confidence > 0.8 ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"}>
                        {(d.confidence * 100).toFixed(1)}%
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
            
            {currentCompliance && (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <h3 className="mb-3 text-sm font-semibold text-slate-300">Frame Analytics</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Compliance Score:</span>
                    <span className={`text-sm font-bold ${currentCompliance.compliance_score > 80 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {currentCompliance.compliance_score}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Risk Level:</span>
                    <span className={`text-sm font-bold uppercase ${currentCompliance.risk_level === 'critical' ? 'text-rose-500' : currentCompliance.risk_level === 'high' ? 'text-orange-500' : 'text-emerald-400'}`}>
                      {currentCompliance.risk_level}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-sm text-slate-400">Missing PPE:</span>
                    <span className="text-sm text-slate-200 capitalize">{currentCompliance.missing_ppe}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
