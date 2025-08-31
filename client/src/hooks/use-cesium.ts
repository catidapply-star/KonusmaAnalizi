import { useState, useRef, useCallback } from 'react';

interface CesiumHook {
  viewer: any | null;
  isLoading: boolean;
  error: string | null;
  loadCesium: () => Promise<void>;
}

export function useCesium(): CesiumHook {
  const [viewer, setViewer] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const viewerRef = useRef<any>(null);
  const cesiumRef = useRef<any>(null);
  const loadingRef = useRef(false);

  const loadCesium = useCallback(async () => {
    if (viewerRef.current || loadingRef.current) return;
    
    loadingRef.current = true;

    // Cleanup any existing viewer
    if (viewerRef.current) {
      try {
        viewerRef.current.destroy();
      } catch (e) {
        console.warn('Error destroying existing viewer:', e);
      }
      viewerRef.current = null;
      setViewer(null);
    }

    try {
      setIsLoading(true);
      setError(null);

      // Set Cesium base URL for static assets
      if (typeof window !== 'undefined') {
        (window as any).CESIUM_BASE_URL = '/cesium';
      }

      // Wait a bit for DOM to be ready
      await new Promise(resolve => setTimeout(resolve, 100));

      // Dynamic import of Cesium
      const Cesium = await import('cesium');
      cesiumRef.current = Cesium;
      (window as any).Cesium = Cesium;
      
      // Set up Ion token if available
      const token = import.meta.env.VITE_CESIUM_ION_TOKEN || '';
      if (token) {
        Cesium.Ion.defaultAccessToken = token;
      }

      // Wait for container to be available
      let attempts = 0;
      while (attempts < 50) {
        const container = document.querySelector('[data-testid="cesium-container"]');
        if (container) {
          break;
        }
        await new Promise(resolve => setTimeout(resolve, 100));
        attempts++;
      }

      const container = document.querySelector('[data-testid="cesium-container"]');
      if (!container) {
        throw new Error('Cesium container not found after waiting');
      }

      // Clear container safely
      while (container.firstChild) {
        container.removeChild(container.firstChild);
      }

      console.log('Creating Cesium viewer...');

      const cesiumViewer = new Cesium.Viewer(container, {
        baseLayerPicker: false,
        geocoder: false,
        homeButton: false,
        timeline: false,
        animation: false,
        sceneModePicker: false,
        navigationHelpButton: false,
        infoBox: false,
        selectionIndicator: false,
        fullscreenButton: false,
        terrainProvider: token 
          ? await Cesium.createWorldTerrainAsync() 
          : new Cesium.EllipsoidTerrainProvider()
      });

      // Set imagery provider after creation
      cesiumViewer.imageryLayers.removeAll();
      cesiumViewer.imageryLayers.addImageryProvider(
        new Cesium.OpenStreetMapImageryProvider({ 
          url: 'https://tile.openstreetmap.org/' 
        })
      );

      cesiumViewer.scene.globe.depthTestAgainstTerrain = true;
      cesiumViewer.scene.globe.enableLighting = false;
      
      // Hide Cesium UI elements
      if (cesiumViewer.cesiumWidget && cesiumViewer.cesiumWidget.creditContainer) {
        (cesiumViewer.cesiumWidget.creditContainer as HTMLElement).style.display = 'none';
      }

      // Remove toolbar elements
      const toolbar = (cesiumViewer as any).toolbar;
      if (toolbar) {
        (toolbar as HTMLElement).style.display = 'none';
      }

      // Set initial view to Istanbul
      cesiumViewer.camera.setView({
        destination: Cesium.Cartesian3.fromDegrees(28.9784, 41.0082, 2000)
      });
      
      viewerRef.current = cesiumViewer;
      setViewer(cesiumViewer);

      console.log('Cesium viewer created successfully');

    } catch (err) {
      console.error('Cesium loading error:', err);
      setError(err instanceof Error ? err.message : 'Failed to load Cesium');
    } finally {
      setIsLoading(false);
      loadingRef.current = false;
    }
  }, []);

  return {
    viewer,
    isLoading,
    error,
    loadCesium
  };
}
