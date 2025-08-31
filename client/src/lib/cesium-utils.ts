export async function loadCesiumStatic() {
  // Set Cesium base URL for static assets
  if (typeof window !== 'undefined') {
    (window as any).CESIUM_BASE_URL = '/cesium';
  }
}

export function formatCoordinates(lat: number, lon: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}°${latDir}, ${Math.abs(lon).toFixed(4)}°${lonDir}`;
}

export function validateCoordinates(lat: number, lon: number): boolean {
  return lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
}

export function getResolutionDimensions(resolution: string): [number, number] {
  const [width, height] = resolution.split('x').map(Number);
  return [width, height];
}

export function validateVideoSettings(duration: number, fps: number): boolean {
  return duration > 0 && duration <= 60 && fps > 0 && fps <= 60;
}

export interface OrbitAnimationParams {
  center: any; // Cesium.Cartesian3
  heading: number;
  pitch: number;
  range: number;
  duration: number;
  onProgress?: (progress: number) => void;
  onComplete?: () => void;
}

export function createOrbitAnimation(
  viewer: any, 
  params: OrbitAnimationParams
): () => void {
  const { center, heading: startHeading, pitch, range, duration, onProgress, onComplete } = params;
  const Cesium = (window as any).Cesium;
  
  const totalMs = duration * 1000;
  const pitchRad = Cesium.Math.toRadians(pitch);
  const start = performance.now();
  
  let animationId: number;

  // Lock camera controls
  viewer.scene.screenSpaceCameraController.enableRotate = false;
  viewer.scene.screenSpaceCameraController.enableTranslate = false;

  const animate = (now: number) => {
    const elapsed = now - start;
    const t = Math.min(1, elapsed / totalMs);
    const heading = startHeading + (t * Cesium.Math.TWO_PI);
    
    viewer.camera.lookAt(center, new Cesium.HeadingPitchRange(heading, pitchRad, range));
    viewer.scene.requestRender();
    
    if (onProgress) {
      onProgress(t * 100);
    }

    if (t < 1) {
      animationId = requestAnimationFrame(animate);
    } else {
      // Cleanup
      viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY);
      viewer.scene.screenSpaceCameraController.enableRotate = true;
      viewer.scene.screenSpaceCameraController.enableTranslate = true;
      if (onComplete) {
        onComplete();
      }
    }
  };

  // Set initial camera position
  viewer.camera.lookAt(center, new Cesium.HeadingPitchRange(startHeading, pitchRad, range));
  viewer.scene.requestRender();
  animationId = requestAnimationFrame(animate);

  // Return cleanup function
  return () => {
    if (animationId) {
      cancelAnimationFrame(animationId);
    }
    viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY);
    viewer.scene.screenSpaceCameraController.enableRotate = true;
    viewer.scene.screenSpaceCameraController.enableTranslate = true;
  };
}
