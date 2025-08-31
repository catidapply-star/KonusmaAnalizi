import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { CesiumViewer } from '@/components/cesium-viewer';
import { VideoPreview } from '@/components/video-preview';
import { ControlPanel } from '@/components/control-panel';
import { useCesium } from '@/hooks/use-cesium';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function Home() {
  const { toast } = useToast();
  const { viewer, isLoading: cesiumLoading, loadCesium } = useCesium();

  // Form state
  const [lat, setLat] = useState(41.0082);
  const [lon, setLon] = useState(28.9784);
  const [range, setRange] = useState(1200);
  const [pitchDeg, setPitchDeg] = useState(-30);
  const [duration, setDuration] = useState(12);
  const [fps, setFps] = useState(30);
  const [resolution, setResolution] = useState('1920x1080');
  const [title, setTitle] = useState('Satılık Arazi — Örnek Başlık');

  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingProgress, setRecordingProgress] = useState(0);
  const [webmUrl, setWebmUrl] = useState<string | null>(null);
  const [mp4Url, setMp4Url] = useState<string | null>(null);
  const [isConverting, setIsConverting] = useState(false);

  useEffect(() => {
    loadCesium();
  }, [loadCesium]);

  const [width, height] = resolution.split('x').map(Number);

  const handleStartRecording = async () => {
    if (!viewer || cesiumLoading) {
      toast({
        title: "Hata",
        description: "Cesium henüz yüklenmedi. Lütfen bekleyin.",
        variant: "destructive"
      });
      return;
    }

    try {
      setIsRecording(true);
      setRecordingProgress(0);

      // Position camera
      const Cesium = (window as any).Cesium;
      const center = Cesium.Cartesian3.fromDegrees(lon, lat);
      
      await viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(lon, lat, range * 1.8),
        duration: 1.2
      });

      await new Promise(resolve => setTimeout(resolve, 1300));

      // Start recording
      const fpsNum = Math.max(1, Math.min(60, fps));
      const stream = viewer.scene.canvas.captureStream(fpsNum);
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm;codecs=vp8';

      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(stream, { 
        mimeType: mime, 
        videoBitsPerSecond: 8_000_000 
      });

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setWebmUrl(url);
        setIsRecording(false);
        setRecordingProgress(0);
        
        toast({
          title: "Başarılı",
          description: "WebM video başarıyla oluşturuldu!",
        });
      };

      recorder.start();

      // 360° orbit animation
      const totalMs = duration * 1000;
      const pitchRad = Cesium.Math.toRadians(pitchDeg);
      const start = performance.now();

      // Lock camera controls
      viewer.scene.screenSpaceCameraController.enableRotate = false;
      viewer.scene.screenSpaceCameraController.enableTranslate = false;

      const animate = (now: number) => {
        const elapsed = now - start;
        const t = Math.min(1, elapsed / totalMs);
        const heading = t * Cesium.Math.TWO_PI;
        
        viewer.camera.lookAt(center, new Cesium.HeadingPitchRange(heading, pitchRad, range));
        viewer.scene.requestRender();
        
        setRecordingProgress(t * 100);

        if (t < 1) {
          requestAnimationFrame(animate);
        } else {
          // Cleanup
          viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY);
          viewer.scene.screenSpaceCameraController.enableRotate = true;
          viewer.scene.screenSpaceCameraController.enableTranslate = true;
          recorder.stop();
        }
      };

      // Set initial camera position
      viewer.camera.lookAt(center, new Cesium.HeadingPitchRange(0, pitchRad, range));
      viewer.scene.requestRender();
      requestAnimationFrame(animate);

    } catch (error) {
      console.error('Recording error:', error);
      setIsRecording(false);
      setRecordingProgress(0);
      toast({
        title: "Hata",
        description: "Video kaydı başlatılamadı. Tarayıcınızın MediaRecorder API'sini desteklediğinden emin olun.",
        variant: "destructive"
      });
    }
  };

  const handleConvertToMp4 = async () => {
    if (!webmUrl) return;

    try {
      setIsConverting(true);
      
      const response = await fetch(webmUrl);
      const webmBlob = await response.blob();
      
      const formData = new FormData();
      formData.append('file', webmBlob, 'orbit.webm');
      formData.append('title', title || '');

      const result = await fetch('/api/convert', {
        method: 'POST',
        body: formData
      });

      if (!result.ok) {
        throw new Error('Conversion failed');
      }

      const mp4Blob = await result.blob();
      const url = URL.createObjectURL(mp4Blob);
      setMp4Url(url);

      toast({
        title: "Başarılı",
        description: "MP4 video başarıyla oluşturuldu!",
      });

    } catch (error) {
      console.error('Conversion error:', error);
      toast({
        title: "Hata",
        description: "Video dönüştürme işlemi başarısız oldu.",
        variant: "destructive"
      });
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
                <i className="fas fa-globe text-primary-foreground text-lg"></i>
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Terrain Video Maker</h1>
                <p className="text-sm text-muted-foreground">3D Arazi Tanıtım Videosu Üretici</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="text-xs">
                CesiumJS v1.118.0
              </Badge>
              <Button variant="ghost" size="sm" data-testid="button-help">
                <i className="fas fa-question-circle text-muted-foreground"></i>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-120px)]">
          
          {/* Control Panel */}
          <div className="lg:col-span-4 space-y-6">
            <ControlPanel
              lat={lat}
              lon={lon}
              range={range}
              pitchDeg={pitchDeg}
              duration={duration}
              fps={fps}
              resolution={resolution}
              title={title}
              isRecording={isRecording}
              recordingProgress={recordingProgress}
              cesiumLoading={cesiumLoading}
              webmUrl={webmUrl}
              isConverting={isConverting}
              onLatChange={setLat}
              onLonChange={setLon}
              onRangeChange={setRange}
              onPitchDegChange={setPitchDeg}
              onDurationChange={setDuration}
              onFpsChange={setFps}
              onResolutionChange={setResolution}
              onTitleChange={setTitle}
              onStartRecording={handleStartRecording}
              onConvertToMp4={handleConvertToMp4}
            />

            {/* Video Preview */}
            <VideoPreview 
              webmUrl={webmUrl}
              mp4Url={mp4Url}
              onDownloadWebm={() => {
                if (webmUrl) {
                  const a = document.createElement('a');
                  a.href = webmUrl;
                  a.download = 'orbit.webm';
                  a.click();
                }
              }}
              onDownloadMp4={() => {
                if (mp4Url) {
                  const a = document.createElement('a');
                  a.href = mp4Url;
                  a.download = 'orbit.mp4';
                  a.click();
                }
              }}
            />
          </div>

          {/* Viewer Area */}
          <div className="lg:col-span-8">
            <CesiumViewer 
              width={width}
              height={height}
              isLoading={cesiumLoading}
              isRecording={isRecording}
              coordinates={{ lat, lon }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
