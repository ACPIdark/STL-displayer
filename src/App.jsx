import { useState } from 'react';
import * as THREE from 'three';
import './styles.css';
import Sidebar from './components/Sidebar';
import STLCanvas from './viewer/Canvas';
import { calculateVolume } from './utils/volumeCalculator';

function App() {
  const [modelData, setModelData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [geometry, setGeometry] = useState(null);
  const [dimensions, setDimensions] = useState(null);
  const [volume, setVolume] = useState(null);
  const [autoRotate, setAutoRotate] = useState(false);
  const [showGrid, setShowGrid] = useState(false);

  const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.stl')) {
      setError('Please upload a valid .stl file');
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      const sizeMB = (MAX_FILE_SIZE / (1024 * 1024)).toFixed(0);
      setError(`File too large. Maximum size: ${sizeMB}MB. Your file: ${(file.size / (1024 * 1024)).toFixed(1)}MB`);
      return;
    }

    setError(null);
    setLoading(true);
    setGeometry(null);
    setDimensions(null);
    setVolume(null);

    setModelData({ file, fileName: file.name });
    setLoading(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const container = document.querySelector('.viewer-container');
    if (container) container.classList.add('drag-over');
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const container = document.querySelector('.viewer-container');
    if (container) container.classList.remove('drag-over');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const container = document.querySelector('.viewer-container');
    if (container) container.classList.remove('drag-over');

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (!file.name.toLowerCase().endsWith('.stl')) {
        setError('Please upload a valid .stl file');
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        const sizeMB = (MAX_FILE_SIZE / (1024 * 1024)).toFixed(0);
        setError(`File too large. Maximum size: ${sizeMB}MB`);
        return;
      }

      setError(null);
      setLoading(true);
      setGeometry(null);
      setDimensions(null);
      setVolume(null);

      setModelData({ file, fileName: file.name });
      setLoading(false);
    }
  };

  const handleGeometryLoaded = (geo) => {
    if (!geo) {
      setError('No geometry received');
      return;
    }

    try {
      const posAttr = geo.getAttribute('position');
      if (!posAttr || posAttr.count === 0) {
        throw new Error('Geometry has no vertices');
      }

      setGeometry(geo);

      if (!geo.boundingBox) {
        geo.computeBoundingBox();
      }

      const bbox = geo.boundingBox;

      if (!bbox || !bbox.min || !bbox.max) {
        throw new Error('Could not compute bounding box');
      }

      const width = bbox.max.x - bbox.min.x;
      const height = bbox.max.y - bbox.min.y;
      const depth = bbox.max.z - bbox.min.z;

      if (!isFinite(width) || !isFinite(height) || !isFinite(depth)) {
        throw new Error('Invalid dimension values');
      }

      setDimensions({
        width: width.toFixed(2),
        height: height.toFixed(2),
        depth: depth.toFixed(2),
      });

      const vol = calculateVolume(geo);
      setVolume(vol);

      setError(null);
    } catch (err) {
      setError(`Error: ${err.message}`);
      setGeometry(null);
      setDimensions(null);
      setVolume(null);
    }
  };

  const handleError = (errorMsg) => {
    setError(errorMsg);
    setModelData(null);
    setGeometry(null);
    setDimensions(null);
    setVolume(null);
  };

  const handleClearModel = () => {
    setModelData(null);
    setGeometry(null);
    setDimensions(null);
    setVolume(null);
    setError(null);
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>🧊 STL Vision</h1>
        <p>3D STL File Viewer & Analyzer</p>
      </header>

      <div className="upload-section">
        <label htmlFor="stl-upload" className="upload-label">
          Upload STL File
        </label>
        <input
          id="stl-upload"
          type="file"
          accept=".stl"
          onChange={handleFileUpload}
          disabled={loading}
        />
        {modelData && <span className="file-name">{modelData.fileName}</span>}
        {modelData && (
          <button className="clear-btn" onClick={handleClearModel}>
            Clear
          </button>
        )}
        {error && <p className="error">{error}</p>}
      </div>

      <div className="main-layout">
        <div
          className="viewer-container"
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {loading ? (
            <div className="loading-spinner">
              <div className="spinner"></div>
              <p>Loading STL...</p>
            </div>
          ) : modelData ? (
            <STLCanvas
              modelData={modelData}
              onGeometryLoaded={handleGeometryLoaded}
              onError={handleError}
              autoRotate={autoRotate}
              showGrid={showGrid}
            />
          ) : (
            <p style={{ color: '#aaa' }}>Upload an STL file to begin</p>
          )}
        </div>

        <Sidebar
          modelData={modelData}
          geometry={geometry}
          dimensions={dimensions}
          volume={volume}
          autoRotate={autoRotate}
          setAutoRotate={setAutoRotate}
          showGrid={showGrid}
          setShowGrid={setShowGrid}
        />
      </div>
    </div>
  );
}

export default App;
