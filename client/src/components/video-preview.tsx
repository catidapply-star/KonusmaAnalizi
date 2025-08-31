import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface VideoPreviewProps {
  webmUrl: string | null;
  mp4Url: string | null;
  onDownloadWebm: () => void;
  onDownloadMp4: () => void;
}

export function VideoPreview({ webmUrl, mp4Url, onDownloadWebm, onDownloadMp4 }: VideoPreviewProps) {
  return (
    <Card className="p-6 shadow-lg">
      <div className="flex items-center space-x-2 mb-4">
        <i className="fas fa-film text-primary"></i>
        <h3 className="text-lg font-semibold text-foreground">Video Önizleme</h3>
      </div>

      {/* WebM Preview */}
      {webmUrl && (
        <div className="mb-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-foreground">WebM Dosyası</span>
            <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
              Ham Video
            </Badge>
          </div>
          <div className="gradient-border">
            <div className="p-1">
              <video 
                data-testid="video-webm"
                controls 
                className="w-full rounded-md"
                src={webmUrl}
              />
            </div>
          </div>
          <div className="mt-3">
            <Button 
              data-testid="button-download-webm"
              onClick={onDownloadWebm}
              variant="outline" 
              className="w-full"
            >
              <i className="fas fa-download mr-2"></i>WebM İndir
            </Button>
          </div>
        </div>
      )}

      {/* MP4 Preview */}
      {mp4Url && (
        <div className="mb-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-foreground">MP4 Dosyası</span>
            <Badge variant="outline" className="text-xs bg-accent/10 text-accent border-accent/20">
              Başlık Eklenmiş
            </Badge>
          </div>
          <div className="gradient-border">
            <div className="p-1">
              <video 
                data-testid="video-mp4"
                controls 
                className="w-full rounded-md"
                src={mp4Url}
              />
            </div>
          </div>
          <div className="mt-3 flex space-x-2">
            <Button 
              data-testid="button-download-mp4"
              onClick={onDownloadMp4}
              className="flex-1"
            >
              <i className="fas fa-download mr-2"></i>MP4 İndir
            </Button>
            <Button variant="outline" size="sm" data-testid="button-share">
              <i className="fas fa-share-alt"></i>
            </Button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!webmUrl && !mp4Url && (
        <div className="text-center py-8" data-testid="empty-video-state">
          <i className="fas fa-video text-4xl text-muted-foreground mb-3"></i>
          <p className="text-muted-foreground text-sm">
            Henüz video oluşturulmadı.<br />
            Koordinatları ayarlayıp kaydı başlatın.
          </p>
        </div>
      )}
    </Card>
  );
}
