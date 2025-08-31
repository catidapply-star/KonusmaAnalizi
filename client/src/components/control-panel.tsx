import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';

interface ControlPanelProps {
  lat: number;
  lon: number;
  range: number;
  pitchDeg: number;
  duration: number;
  fps: number;
  resolution: string;
  title: string;
  isRecording: boolean;
  recordingProgress: number;
  cesiumLoading: boolean;
  webmUrl: string | null;
  isConverting: boolean;
  onLatChange: (value: number) => void;
  onLonChange: (value: number) => void;
  onRangeChange: (value: number) => void;
  onPitchDegChange: (value: number) => void;
  onDurationChange: (value: number) => void;
  onFpsChange: (value: number) => void;
  onResolutionChange: (value: string) => void;
  onTitleChange: (value: string) => void;
  onStartRecording: () => void;
  onConvertToMp4: () => void;
}

export function ControlPanel({
  lat,
  lon,
  range,
  pitchDeg,
  duration,
  fps,
  resolution,
  title,
  isRecording,
  recordingProgress,
  cesiumLoading,
  webmUrl,
  isConverting,
  onLatChange,
  onLonChange,
  onRangeChange,
  onPitchDegChange,
  onDurationChange,
  onFpsChange,
  onResolutionChange,
  onTitleChange,
  onStartRecording,
  onConvertToMp4
}: ControlPanelProps) {
  return (
    <Card className="p-6 shadow-lg">
      <div className="flex items-center space-x-2 mb-6">
        <i className="fas fa-sliders-h text-primary"></i>
        <h2 className="text-lg font-semibold text-foreground">Parametreler</h2>
      </div>

      <div className="space-y-4">
        {/* Coordinates */}
        <div>
          <Label className="text-sm font-medium text-muted-foreground mb-2">Koordinatlar</Label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-muted-foreground mb-1">Enlem (Lat)</Label>
              <Input
                data-testid="input-latitude"
                type="number"
                step="0.000001"
                value={lat}
                onChange={(e) => onLatChange(parseFloat(e.target.value) || 0)}
                className="text-sm"
                placeholder="41.0082"
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1">Boylam (Lon)</Label>
              <Input
                data-testid="input-longitude"
                type="number"
                step="0.000001"
                value={lon}
                onChange={(e) => onLonChange(parseFloat(e.target.value) || 0)}
                className="text-sm"
                placeholder="28.9784"
              />
            </div>
          </div>
        </div>

        {/* Camera Settings */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs text-muted-foreground mb-1">Mesafe (m)</Label>
            <Input
              data-testid="input-range"
              type="number"
              value={range}
              onChange={(e) => onRangeChange(parseInt(e.target.value) || 1000)}
              className="text-sm"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1">Tilt (°)</Label>
            <Input
              data-testid="input-pitch"
              type="number"
              value={pitchDeg}
              onChange={(e) => onPitchDegChange(parseFloat(e.target.value) || -30)}
              className="text-sm"
            />
          </div>
        </div>

        {/* Video Settings */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs text-muted-foreground mb-1">Süre (sn)</Label>
            <Input
              data-testid="input-duration"
              type="number"
              value={duration}
              onChange={(e) => onDurationChange(parseInt(e.target.value) || 10)}
              className="text-sm"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1">FPS</Label>
            <Select value={fps.toString()} onValueChange={(value) => onFpsChange(parseInt(value))}>
              <SelectTrigger data-testid="select-fps" className="text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="24">24</SelectItem>
                <SelectItem value="30">30</SelectItem>
                <SelectItem value="60">60</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Resolution */}
        <div>
          <Label className="text-xs text-muted-foreground mb-1">Çözünürlük</Label>
          <Select value={resolution} onValueChange={onResolutionChange}>
            <SelectTrigger data-testid="select-resolution" className="text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1920x1080">1920×1080 (Full HD)</SelectItem>
              <SelectItem value="1280x720">1280×720 (HD)</SelectItem>
              <SelectItem value="3840x2160">3840×2160 (4K)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Title */}
        <div>
          <Label className="text-xs text-muted-foreground mb-1">Video Başlığı</Label>
          <Input
            data-testid="input-title"
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            className="text-sm"
            placeholder="Video başlığını girin..."
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3 mt-6">
        <Button
          data-testid="button-record"
          onClick={onStartRecording}
          disabled={cesiumLoading || isRecording}
          className="w-full"
          variant={isRecording ? "destructive" : "default"}
        >
          <i className={`fas ${isRecording ? 'fa-stop' : 'fa-video'} mr-2`}></i>
          {isRecording ? 'Kaydı Durdur' : 'Kaydı Başlat'}
        </Button>

        <Button
          data-testid="button-convert"
          onClick={onConvertToMp4}
          disabled={!webmUrl || isConverting}
          className="w-full"
          variant="secondary"
        >
          <i className={`fas ${isConverting ? 'fa-spinner fa-spin' : 'fa-magic'} mr-2`}></i>
          {isConverting ? 'Çevriliyor...' : "MP4'e Çevir"}
        </Button>
      </div>

      {/* Recording Status */}
      {isRecording && (
        <Card className="mt-4 p-3 bg-destructive/10 border-destructive/20">
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-2 h-2 bg-destructive rounded-full recording-indicator"></div>
            <span className="text-sm text-destructive font-medium">Kayıt alınıyor...</span>
          </div>
          <Progress value={recordingProgress} className="h-1.5" />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span data-testid="text-progress-current">{(recordingProgress / 100 * duration).toFixed(1)}s</span>
            <span data-testid="text-progress-total">{duration}s</span>
          </div>
        </Card>
      )}
    </Card>
  );
}
