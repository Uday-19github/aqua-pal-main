 import { AppLayout } from "@/components/AppLayout";
import { useState, useEffect, useRef } from "react";
import { Fish, AlertTriangle, CheckCircle, Activity, Upload, Play, Pause, Trash2, Video, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { initModel, analyzeVideoFrame, formatDetectionsForFrontend, FishAnalysisResult } from "@/lib/videoAnalysis";

interface FishDetection {
  id: string;
  status: "normal" | "abnormal" | "disease";
  label: string;
  confidence: number;
  timestamp: Date;
}

interface VideoRecord {
  id: string;
  originalName: string;
  duration: number;
  uploadedAt: Date;
  status: string;
  detectionCount: number;
  videoUrl?: string;
}

const statusLabels = {
  normal: { text: "Normal Behavior", icon: CheckCircle, className: "bg-success/15 text-success" },
  abnormal: { text: "Abnormal Movement", icon: AlertTriangle, className: "bg-warning/15 text-warning" },
  disease: { text: "Possible Disease/Stress", icon: Activity, className: "bg-critical/15 text-critical" },
};

function generateDetection(): FishDetection {
  const rand = Math.random();
  const status = rand > 0.7 ? "abnormal" : rand > 0.9 ? "disease" : "normal";
  return {
    id: crypto.randomUUID(),
    status,
    label: statusLabels[status].text,
    confidence: 70 + Math.random() * 28,
    timestamp: new Date(),
  };
}

const FishMonitoring = () => {
  const [detections, setDetections] = useState<FishDetection[]>(() =>
    Array.from({ length: 5 }, generateDetection)
  );
  const [videos, setVideos] = useState<VideoRecord[]>([]);
  const [uploading, setUploading] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<VideoRecord | null>(null);
  const [videoDetections, setVideoDetections] = useState<FishDetection[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [analyzingVideo, setAnalyzingVideo] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Initialize the AI model on mount
  useEffect(() => {
    const loadModel = async () => {
      try {
        await initModel();
        setModelLoaded(true);
        console.log('AI Model loaded successfully');
      } catch (error) {
        console.error('Failed to load AI model:', error);
      }
    };
    loadModel();
  }, []);

  // Load videos
  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const data = await api.getVideos();
        if (Array.isArray(data)) {
          const videosWithUrls = (data as VideoRecord[]).map(v => ({
            ...v,
            videoUrl: `http://localhost:3001/api/fish/video/${v.id}`
          }));
          setVideos(videosWithUrls);
        }
      } catch (error) {
        console.error("Failed to fetch videos:", error);
      }
    };
    fetchVideos();
  }, []);

  // Auto-refresh detections
  useEffect(() => {
    const interval = setInterval(() => {
      setDetections((prev) => [generateDetection(), ...prev].slice(0, 20));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Analyze video with AI
  const analyzeVideo = async (videoElement: HTMLVideoElement): Promise<FishDetection[]> => {
    if (!modelLoaded) {
      console.warn('Model not loaded yet');
      return [];
    }

    try {
      const result: FishAnalysisResult = await analyzeVideoFrame(videoElement, 5);
      const formattedDetections = formatDetectionsForFrontend(result.detections);
      return formattedDetections;
    } catch (error) {
      console.error('Error analyzing video:', error);
      return [];
    }
  };

  // Handle video upload
  const handleUploadVideo = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const result = await api.uploadVideo(file);
      
      // Refresh videos list
      const data = await api.getVideos();
      if (Array.isArray(data)) {
        const videosWithUrls = (data as VideoRecord[]).map(v => ({
          ...v,
          videoUrl: `http://localhost:3001/api/fish/video/${v.id}`
        }));
        setVideos(videosWithUrls);
      }
      
      // Select the newly uploaded video
      const newVideo = (data as VideoRecord[]).find((v: VideoRecord) => v.id === result.id);
      if (newVideo) {
        const videoWithUrl = {
          ...newVideo,
          videoUrl: `http://localhost:3001/api/fish/video/${newVideo.id}`
        };
        setSelectedVideo(videoWithUrl);
        
        // Wait for upload to complete, then analyze
        setTimeout(async () => {
          // The video will be analyzed when it's selected and has loaded
        }, 1000);
      }
    } catch (error) {
      console.error("Failed to upload video:", error);
      alert("Failed to upload video. Please try again.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // Handle video selection and analysis
  const handleSelectVideo = async (video: VideoRecord) => {
    setIsPlaying(false);
    setVideoDetections([]);
    
    // Set the video URL
    const videoWithUrl = {
      ...video,
      videoUrl: `http://localhost:3001/api/fish/video/${video.id}`
    };
    setSelectedVideo(videoWithUrl);
  };

  // Analyze video when selectedVideo changes and model is loaded
  useEffect(() => {
    if (!selectedVideo || !modelLoaded || !videoRef.current) {
      return;
    }

    const runAnalysis = async () => {
      setAnalyzingVideo(true);
      try {
        // Create a temporary video element for analysis
        const analysisVideo = document.createElement('video');
        analysisVideo.src = selectedVideo.videoUrl;
        analysisVideo.crossOrigin = 'anonymous';
        analysisVideo.muted = true;
        
        // Wait for video to be ready
        await new Promise<void>((resolve, reject) => {
          analysisVideo.onloadeddata = () => resolve();
          analysisVideo.onerror = () => reject(new Error('Failed to load video'));
          // Timeout fallback
          setTimeout(() => resolve(), 5000);
        });

        // Run analysis
        console.log('Starting AI analysis...');
        const detections = await analyzeVideo(analysisVideo);
        console.log('Analysis complete, detections:', detections);
        setVideoDetections(detections);
      } catch (error) {
        console.error('Error analyzing video:', error);
      } finally {
        setAnalyzingVideo(false);
      }
    };

    runAnalysis();
  }, [selectedVideo, modelLoaded]);

  // Handle video deletion
  const handleDeleteVideo = async (videoId: string) => {
    try {
      await api.deleteVideo(videoId);
      setVideos(videos.filter((v) => v.id !== videoId));
      if (selectedVideo?.id === videoId) {
        setSelectedVideo(null);
        setVideoDetections([]);
      }
    } catch (error) {
      console.error("Failed to delete video:", error);
    }
  };

  // Get detection summary
  const summary = {
    normal: detections.filter((d) => d.status === "normal").length,
    abnormal: detections.filter((d) => d.status === "abnormal").length,
    disease: detections.filter((d) => d.status === "disease").length,
  };

  // Get video detections summary
  const videoSummary = {
    normal: videoDetections.filter((d) => d.status === "normal").length,
    abnormal: videoDetections.filter((d) => d.status === "abnormal").length,
    disease: videoDetections.filter((d) => d.status === "disease").length,
  };

  return (
    <AppLayout title="Fish Monitoring">
      <div className="space-y-6 max-w-7xl">
        {/* Model Status */}
        {!modelLoaded && (
          <div className="glass-card rounded-xl p-4 bg-warning/10 border border-warning/30">
            <div className="flex items-center gap-3">
              <Loader2 className="w-5 h-5 text-warning animate-spin" />
              <span className="text-sm text-warning">Loading AI Model...</span>
            </div>
          </div>
        )}

        {/* Video Upload Section */}
        <div className="glass-card rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-foreground">Video Analysis</h3>
              <p className="text-xs text-muted-foreground mt-1">
                {modelLoaded ? 'AI Model Ready - Upload a video to analyze' : 'Loading AI model...'}
              </p>
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                onChange={handleUploadVideo}
                className="hidden"
                id="video-upload"
              />
              <label
                htmlFor="video-upload"
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-all",
                  uploading || !modelLoaded
                    ? "bg-muted text-muted-foreground cursor-not-allowed"
                    : "gradient-ocean text-primary-foreground hover:opacity-90"
                )}
              >
                <Upload className="w-4 h-4" />
                {uploading ? "Uploading..." : "Upload Video"}
              </label>
            </div>
          </div>

          {/* Video Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Video List */}
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {videos.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No videos uploaded yet. Upload a video to analyze fish behavior.
                </p>
              ) : (
                videos.map((video) => (
                  <div
                    key={video.id}
                    onClick={() => handleSelectVideo(video)}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all",
                      selectedVideo?.id === video.id
                        ? "bg-primary/10 border border-primary"
                        : "bg-muted/50 hover:bg-muted"
                    )}
                  >
                    <Video className="w-5 h-5 text-muted-foreground" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {video.originalName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {video.duration.toFixed(0)}s • {video.detectionCount} detections
                      </p>
                    </div>
                    <span className={cn(
                      "text-xs px-2 py-0.5 rounded-full",
                      video.status === "completed" ? "bg-success/15 text-success" : "bg-warning/15 text-warning"
                    )}>
                      {video.status}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteVideo(video.id);
                      }}
                      className="p-1 hover:bg-destructive/10 rounded"
                      title="Delete video"
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Video Preview */}
            <div className="lg:col-span-2">
              {selectedVideo ? (
                <div className="aspect-video bg-gradient-to-br from-ocean/20 via-primary/10 to-teal/20 rounded-lg flex flex-col items-center justify-center relative overflow-hidden">
                  {/* Hidden video element for analysis */}
                  <video
                    ref={videoRef}
                    src={selectedVideo.videoUrl}
                    className="hidden"
                    crossOrigin="anonymous"
                  />
                  
                  {selectedVideo.status === "processing" || analyzingVideo ? (
                    <div className="text-center">
                      <div className="w-12 h-12 border-4 border-ocean/30 border-t-ocean rounded-full animate-spin mx-auto mb-4" />
                      <p className="text-sm text-foreground">
                        {analyzingVideo ? "Analyzing video with AI..." : "Processing video..."}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {analyzingVideo ? "Detecting fish and analyzing behavior" : "Please wait"}
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Always show video when a video is selected */}
                      <video
                        ref={videoRef}
                        src={selectedVideo.videoUrl}
                        className="w-full h-full object-contain"
                        controls
                        onPlay={() => setIsPlaying(true)}
                        onPause={() => setIsPlaying(false)}
                      />
                      <div className="absolute bottom-4 flex gap-2">
                        <button
                          onClick={() => setIsPlaying(!isPlaying)}
                          className="w-10 h-10 rounded-full bg-primary/80 flex items-center justify-center text-primary-foreground hover:bg-primary transition-colors"
                          title={isPlaying ? "Pause" : "Play"}
                        >
                          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="aspect-video bg-gradient-to-br from-ocean/10 to-teal/10 rounded-lg flex items-center justify-center">
                  <p className="text-sm text-muted-foreground">Select a video to preview</p>
                </div>
              )}

              {/* Video Stats - Show actual analysis results */}
              {selectedVideo && (
                <div className="mt-4 grid grid-cols-3 gap-3">
                  {Object.entries(statusLabels).map(([status, info]) => {
                    const Icon = info.icon;
                    const count = videoSummary[status as keyof typeof videoSummary];
                    return (
                      <div key={status} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4" />
                          <span className="text-sm text-foreground">{info.text}</span>
                        </div>
                        <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", info.className)}>
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Video Analysis Detection Results - Show all detections */}
              {selectedVideo && videoDetections.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-sm font-semibold text-foreground mb-2">Analysis Results</h4>
                  <div className="space-y-1 max-h-40 overflow-y-auto rounded-lg bg-muted/30 p-2">
                    {videoDetections.map((detection, index) => {
                      const info = statusLabels[detection.status];
                      const Icon = info.icon;
                      return (
                        <div key={detection.id || index} className="flex items-center gap-2 p-2 rounded bg-background/50 text-xs">
                          <Icon className="w-3 h-3 shrink-0" />
                          <span className="flex-1">{detection.label}</span>
                          <span className={cn("text-xs font-medium px-1.5 py-0.5 rounded-full", info.className)}>
                            {detection.confidence.toFixed(0)}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* AI Model Info */}
              <div className="mt-4 glass-card rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-semibold text-foreground">AI Model</h4>
                  <span className={cn(
                    "text-xs px-2 py-0.5 rounded-full",
                    modelLoaded ? "bg-success/15 text-success" : "bg-warning/15 text-warning"
                  )}>
                    {modelLoaded ? "Ready" : "Loading"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mb-3">COCO-SSD Object Detection + Fish Behavior Classifier</p>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-muted-foreground">Model:</span>
                  <span className="font-medium text-foreground">lite_mobilenet_v2</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Real-time Detection Section */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Summary Cards */}
          <div className="lg:col-span-1 space-y-3">
            <div className="glass-card rounded-xl p-4">
              <h3 className="text-sm font-semibold text-foreground mb-3">Detection Summary</h3>
              <div className="space-y-3">
                {Object.entries(statusLabels).map(([status, info]) => {
                  const Icon = info.icon;
                  const count = summary[status as keyof typeof summary];
                  return (
                    <div key={status} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4" />
                        <span className="text-sm text-foreground">{info.text}</span>
                      </div>
                      <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", info.className)}>
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Real-time Feed */}
          <div className="lg:col-span-3 glass-card rounded-xl overflow-hidden">
            <div className="aspect-video bg-gradient-to-br from-ocean/20 via-primary/10 to-teal/20 flex items-center justify-center relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,hsl(195,80%,40%,0.08),transparent_50%),radial-gradient(circle_at_70%_60%,hsl(165,60%,45%,0.08),transparent_50%)]" />
              {[
                { top: "25%", left: "30%", status: "normal" },
                { top: "45%", left: "55%", status: "normal" },
                { top: "60%", left: "20%", status: "abnormal" },
                { top: "35%", left: "70%", status: "normal" },
                { top: "70%", left: "65%", status: "normal" },
              ].map((fish, i) => (
                <div
                  key={i}
                  className={cn(
                    "absolute w-8 h-8 rounded-full flex items-center justify-center animate-float",
                    fish.status === "normal" ? "bg-success/30" : fish.status === "abnormal" ? "bg-warning/30" : "bg-critical/30"
                  )}
                  style={{ top: fish.top, left: fish.left }}
                >
                  <Fish className={cn(
                    "w-4 h-4",
                    fish.status === "normal" ? "text-success" : fish.status === "abnormal" ? "text-warning" : "text-critical"
                  )} />
                </div>
              ))}
              <div className="absolute bottom-4 right-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                <span className="text-xs text-foreground">Live</span>
              </div>
            </div>
          </div>
        </div>

        {/* Detection Log */}
        <div className="glass-card rounded-xl p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Detection Log</h3>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {detections.map((d) => {
              const info = statusLabels[d.status];
              const Icon = info.icon;
              return (
                <div key={d.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 text-sm animate-fade-in">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="flex-1">{d.label}</span>
                  <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", info.className)}>
                    {d.confidence.toFixed(0)}%
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {d.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default FishMonitoring;
