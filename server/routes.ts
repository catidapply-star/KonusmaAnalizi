import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import path from 'path';
import fs from 'fs';
import { IncomingForm } from 'formidable';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegPath from 'ffmpeg-static';

// Set FFmpeg path
if (ffmpegPath) {
  ffmpeg.setFfmpegPath(ffmpegPath);
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Video conversion endpoint
  app.post('/api/convert', async (req, res) => {
    try {
      console.log('Starting video conversion...');
      
      const uploadDir = path.join(process.cwd(), 'tmp');
      await fs.promises.mkdir(uploadDir, { recursive: true });

      const form = new IncomingForm({ 
        uploadDir, 
        multiples: false, 
        keepExtensions: true, 
        maxFileSize: 200 * 1024 * 1024 // 200MB
      });

      form.parse(req, (err, fields, files) => {
        if (err) {
          console.error('Form parse error:', err);
          return res.status(500).json({ error: 'Upload parse failed' });
        }

        const fileArray = Array.isArray(files.file) ? files.file : [files.file];
        const file = fileArray[0];
        
        if (!file) {
          return res.status(400).json({ error: 'file is required' });
        }

        const inputPath = file.filepath || file.path;
        const outPath = path.join(uploadDir, `out-${Date.now()}.mp4`);

        console.log('Input file:', inputPath);
        console.log('Output path:', outPath);

        const titleArray = Array.isArray(fields.title) ? fields.title : [fields.title];
        const title = (titleArray[0] || '').toString();
        const safeTitle = title.replace(/:/g, '\\:').replace(/'/g, "\\'").replace(/"/g, '\\"');

        console.log('Title:', title);

        let command = ffmpeg(inputPath)
          .videoCodec('libx264')
          .outputOptions([
            '-preset medium', 
            '-crf 18', 
            '-pix_fmt yuv420p',
            '-movflags +faststart' // For web streaming
          ])
          .on('start', (commandLine) => {
            console.log('FFmpeg command:', commandLine);
          })
          .on('error', (e) => {
            console.error('ffmpeg error:', e.message);
            if (!res.headersSent) {
              res.status(500).json({ error: 'ffmpeg failed: ' + e.message });
            }
            cleanup();
          })
          .on('end', () => {
            console.log('FFmpeg processing complete');
            try {
              if (!fs.existsSync(outPath)) {
                throw new Error('Output file was not created');
              }

              const stats = fs.statSync(outPath);
              console.log(`Output file size: ${stats.size} bytes`);

              res.setHeader('Content-Type', 'video/mp4');
              res.setHeader('Content-Disposition', 'attachment; filename="orbit.mp4"');
              res.setHeader('Content-Length', stats.size.toString());
              
              const stream = fs.createReadStream(outPath);
              stream.pipe(res);
              
              stream.on('close', () => {
                console.log('Video download complete');
                cleanup();
              });
              
              stream.on('error', (streamErr) => {
                console.error('Stream error:', streamErr);
                cleanup();
              });
            } catch (e) {
              console.error('Stream setup error:', e);
              if (!res.headersSent) {
                res.status(500).json({ error: 'Failed to send video file' });
              }
              cleanup();
            }
          })
          .on('progress', (progress) => {
            if (progress.percent) {
              console.log('Processing: ' + progress.percent.toFixed(1) + '% done');
            }
          });

        // Add title overlay if provided
        if (title && title.trim()) {
          console.log('Adding title overlay...');
          const drawtext = `drawtext=text='${safeTitle}':x=(w-text_w)/2:y=50:fontsize=48:fontcolor=white:box=1:boxcolor=black@0.7:boxborderw=10`;
          command = command.videoFilters(drawtext);
        }

        command.save(outPath);

        function cleanup() {
          setTimeout(() => {
            try { 
              if (fs.existsSync(outPath)) {
                fs.unlinkSync(outPath);
                console.log('Cleaned up output file');
              }
            } catch (e) {
              console.error('Cleanup error (output):', e);
            }
            try { 
              if (fs.existsSync(inputPath)) {
                fs.unlinkSync(inputPath);
                console.log('Cleaned up input file');
              }
            } catch (e) {
              console.error('Cleanup error (input):', e);
            }
          }, 5000); // Delay cleanup to allow download to complete
        }
      });

    } catch (error) {
      console.error('Convert API error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ 
      status: 'ok', 
      timestamp: new Date().toISOString(),
      ffmpeg: !!ffmpegPath,
      ffmpegPath: ffmpegPath || 'not found'
    });
  });

  // Cesium assets endpoint info
  app.get('/api/cesium-status', (req, res) => {
    const cesiumPath = path.join(process.cwd(), 'public', 'cesium');
    const exists = fs.existsSync(cesiumPath);
    const widgetsExists = fs.existsSync(path.join(cesiumPath, 'Widgets', 'widgets.css'));
    
    res.json({ 
      cesiumAssetsAvailable: exists,
      cesiumPath: '/cesium',
      widgetsCssAvailable: widgetsExists
    });
  });

  // Serve Cesium static assets
  app.use('/cesium', (req, res, next) => {
    const cesiumPath = path.join(process.cwd(), 'public', 'cesium');
    if (fs.existsSync(cesiumPath)) {
      // Serve static files from cesium directory
      const filePath = path.join(cesiumPath, req.path);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        return res.sendFile(filePath);
      }
    }
    next();
  });

  const httpServer = createServer(app);
  return httpServer;
}
