// Canvas.jsx
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import ModelViewer from './ModelViewer';
import * as THREE from 'three';
import { useEffect } from 'react';

function CameraController({ geometry }) {
  const { camera } = useThree();

  useEffect(() => {
    if (!geometry) {
      console.log('[CameraController] No geometry');
      return;
    }

    try {
      console.log('[CameraController] Setting up camera for geometry');
      const bbox = new THREE.Box3().setFromBufferGeometry(geometry);
      const size = bbox.getSize(new THREE.Vector3());
      const center = bbox.getCenter(new THREE.Vector3());

      const maxDim = Math.max(size.x, size.y, size.z);
      const fov = camera.fov * (Math.PI / 180);
      let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2));

      cameraZ *= 1.5;

      camera.position.set(center.x, center.y, center.z + cameraZ);
      camera.lookAt(center);
      camera.updateProjectionMatrix();

      console.log('[CameraController] Camera positioned at:', camera.position);
    } catch (err) {
      console.error('[CameraController] Error:', err);
    }
  }, [geometry, camera]);

  return null;
}

function AutoRotator({ autoRotate }) {
  const { scene } = useThree();

  useFrame(() => {
    if (autoRotate) {
      scene.children.forEach((child) => {
        if (child.isMesh && child.geometry) {
          child.rotation.y += 0.005;
        }
      });
    }
  });

  return null;
}

function GridComponent({ showGrid }) {
  if (!showGrid) return null;

  const gridHelper = new THREE.GridHelper(200, 20);
  return <primitive object={gridHelper} />;
}

function STLCanvas({ modelData, onGeometryLoaded, onError, autoRotate, showGrid }) {
  useEffect(() => {
    // Handle WebGL context loss
    const handleContextLoss = () => {
      console.warn('WebGL context lost, attempting recovery...');
    };

    const handleContextRestore = () => {
      console.log('WebGL context restored');
    };

    const canvas = document.querySelector('canvas');
    if (canvas) {
      canvas.addEventListener('webglcontextlost', handleContextLoss);
      canvas.addEventListener('webglcontextrestored', handleContextRestore);

      return () => {
        canvas.removeEventListener('webglcontextlost', handleContextLoss);
        canvas.removeEventListener('webglcontextrestored', handleContextRestore);
      };
    }
  }, []);

  return (
    <Canvas
      style={{ width: '100%', height: '100%' }}
      camera={{ position: [0, 0, 150], fov: 50 }}
      gl={{
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      }}
      onCreated={(state) => {
        console.log('[STLCanvas] Canvas created');
        state.gl.setClearColor(0x0a0e27);
      }}
      onError={(error) => {
        console.error('Canvas error:', error);
        if (onError) {
          onError('3D rendering error. Please try a smaller file.');
        }
      }}
    >
      <PerspectiveCamera makeDefault position={[0, 0, 150]} fov={50} near={0.1} far={10000} />

      <ambientLight intensity={0.6} />
      <directionalLight position={[15, 15, 15]} intensity={0.9} />
      <directionalLight position={[-15, -15, -15]} intensity={0.4} />

      <color attach="background" args={['#0a0e27']} />

      <OrbitControls
        enableZoom={true}
        enablePan={true}
        autoRotate={false}
        autoRotateSpeed={4}
      />

      <AutoRotator autoRotate={autoRotate} />

      <GridComponent showGrid={showGrid} />

      {modelData && (
        <>
          <CameraController geometry={modelData.geometry} />
          <ModelViewer
            file={modelData.file}
            onGeometryLoaded={onGeometryLoaded}
            onError={onError}
          />
        </>
      )}
    </Canvas>
  );
}

export default STLCanvas;
