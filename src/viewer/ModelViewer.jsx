// ModelViewer.jsx
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader';

function ModelViewer({ file, onGeometryLoaded, onError }) {
  const [geometry, setGeometry] = useState(null);
  const meshRef = useRef();
  const loadedRef = useRef(false);

  // Max file size: 100MB
  const MAX_FILE_SIZE = 100 * 1024 * 1024;

  useEffect(() => {
    if (!file || loadedRef.current) return;

    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      const sizeMB = (MAX_FILE_SIZE / (1024 * 1024)).toFixed(0);
      onError(`File too large. Max size: ${sizeMB}MB`);
      return;
    }

    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const arrayBuffer = event.target.result;

        if (!arrayBuffer || arrayBuffer.byteLength < 84) {
          throw new Error('File is too small or invalid');
        }

        // Safety check: if file is suspiciously large, warn user
        if (arrayBuffer.byteLength > 50 * 1024 * 1024) {
          console.warn('Large STL file detected, processing may take a moment...');
        }

        const loader = new STLLoader();
        let loadedGeometry;

        try {
          loadedGeometry = loader.parse(arrayBuffer);
        } catch (parseErr) {
          throw new Error(`STL parsing failed: ${parseErr.message}`);
        }

        if (!loadedGeometry) {
          throw new Error('STLLoader returned null geometry');
        }

        const positionAttribute = loadedGeometry.getAttribute('position');
        if (!positionAttribute || positionAttribute.count === 0) {
          throw new Error('Geometry has no vertices');
        }

        // Only compute what's needed
        loadedGeometry.center();
        loadedGeometry.computeVertexNormals();
        loadedGeometry.computeBoundingBox();

        setGeometry(loadedGeometry);
        loadedRef.current = true;

        if (onGeometryLoaded) {
          onGeometryLoaded(loadedGeometry);
        }
      } catch (err) {
        const errorMsg = `Failed to load STL: ${err.message}`;
        loadedRef.current = false;
        if (onError) {
          onError(errorMsg);
        }
      }
    };

    reader.onerror = () => {
      loadedRef.current = false;
      if (onError) {
        onError('Failed to read file');
      }
    };

    reader.onabort = () => {
      loadedRef.current = false;
      if (onError) {
        onError('File reading was aborted');
      }
    };

    reader.readAsArrayBuffer(file);

    return () => {
      loadedRef.current = false;
    };
  }, [file, onGeometryLoaded, onError]);

  return (
    <>
      {geometry && (
        <mesh ref={meshRef} geometry={geometry}>
          <meshStandardMaterial
            color="#667eea"
            metalness={0.3}
            roughness={0.4}
            emissive="#1a1a2e"
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </>
  );
}

export default ModelViewer;
