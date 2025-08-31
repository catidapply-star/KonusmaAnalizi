import { useEffect, useRef, Component } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

class ErrorBoundary extends Component<{children: React.ReactNode}, {hasError: boolean}> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(_: Error) {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('Cesium viewer error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="text-center py-8">
          <div className="text-red-500 mb-2">
            <i className="fas fa-exclamation-triangle text-2xl"></i>
          </div>
          <p className="text-sm text-muted-foreground">
            3D görünüm yüklenirken hata oluştu.<br />
            Sayfa yenilemeyi deneyin.
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}

interface CesiumViewerProps {
  width: number;
  height: number;
  isLoading: boolean;
  isRecording: boolean;
  coordinates: { lat: number; lon: number };
}

export function CesiumViewer({ width, height, isLoading, isRecording, coordinates }: CesiumViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Resize container when dimensions change
    if (containerRef.current) {
      containerRef.current.style.width = `${Math.min(width, window.innerWidth - 100)}px`;
      containerRef.current.style.height = `${Math.min(height, window.innerHeight - 200)}px`;
    }
  }, [width, height]);

  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <Card className="shadow-lg h-full min-h-[600px]">
      {/* Viewer Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center space-x-3">
          <i className="fas fa-globe-americas text-primary"></i>
          <div>
            <h3 className="font-medium text-foreground">3D Terrain Viewer</h3>
            <p className="text-xs text-muted-foreground">CesiumJS ile desteklenen gerçek zamanlı 3D görünüm</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {isLoading ? (
            <div className="flex items-center space-x-2 text-muted-foreground">
              <div className="animate-spin w-4 h-4 border-2 border-muted-foreground border-t-transparent rounded-full"></div>
              <span className="text-sm">Cesium yükleniyor...</span>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" data-testid="button-terrain">
                <i className="fas fa-mountain text-muted-foreground"></i>
              </Button>
              <Button variant="ghost" size="sm" data-testid="button-fullscreen">
                <i className="fas fa-expand text-muted-foreground"></i>
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* 3D Viewer Container */}
      <div className="relative p-4 h-[calc(100%-80px)]">
        <div 
          ref={containerRef}
          data-testid="cesium-container"
          className="w-full h-full bg-gradient-to-br from-blue-900/20 to-purple-900/20 rounded-lg flex items-center justify-center relative overflow-hidden cesium-viewer"
          style={{ width: Math.min(width, window.innerWidth - 100), height: Math.min(height, window.innerHeight - 200) }}
        >
          {/* Loading State */}
          {isLoading && (
            <div className="text-center z-10 absolute inset-0 flex items-center justify-center bg-background/50">
              <div>
                <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-foreground font-medium mb-2">3D Görünüm Yükleniyor</p>
                <p className="text-sm text-muted-foreground">Cesium ve terrain verileri hazırlanıyor...</p>
              </div>
            </div>
          )}

          {/* Recording Overlay */}
          {isRecording && (
            <div className="absolute inset-0 bg-black/20 flex items-center justify-center z-20">
              <div className="bg-black/80 text-white px-6 py-4 rounded-lg text-center">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full recording-indicator"></div>
                  <span className="font-medium">Kayıt Alınıyor</span>
                </div>
                <div className="text-sm opacity-75">
                  Kamera 360° döndürülüyor...
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Status Bar */}
        <div className="absolute bottom-0 left-0 right-0 bg-black/80 text-white px-4 py-2 rounded-b-lg">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-4">
              <span className="flex items-center space-x-1">
                <i className="fas fa-layer-group text-xs"></i>
                <span>OpenStreetMap</span>
              </span>
              <span className="flex items-center space-x-1">
                <i className="fas fa-mountain text-xs"></i>
                <span>World Terrain</span>
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <span data-testid="text-coordinates">
                {coordinates.lat.toFixed(4)}°N, {Math.abs(coordinates.lon).toFixed(4)}°{coordinates.lon >= 0 ? 'E' : 'W'}
              </span>
              <span data-testid="text-resolution">{width}×{height}</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
    </ErrorBoundary>
  );
}
