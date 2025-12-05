function Sidebar({
  modelData,
  geometry,
  dimensions,
  volume,
  autoRotate,
  setAutoRotate,
  showGrid,
  setShowGrid,
}) {
  const handleScreenshot = () => {
    const canvas = document.querySelector('canvas');
    if (canvas) {
      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = `stl-model-${Date.now()}.png`;
      link.click();
    }
  };

  const hasModelData = modelData && geometry && dimensions;

  return (
    <aside className="sidebar">
      <h2>📊 Model Info</h2>

      {hasModelData ? (
        <div className="info-group">
          <div className="info-item">
            <label>Dimensions</label>
            <p>Width: <span className="value">{dimensions.width}</span> mm</p>
            <p>Height: <span className="value">{dimensions.height}</span> mm</p>
            <p>Depth: <span className="value">{dimensions.depth}</span> mm</p>
          </div>

          <div className="info-item">
            <label>Volume</label>
            <p><span className="value">{volume}</span> cm³</p>
          </div>

          <div className="info-item">
            <label>File</label>
            <p className="file-info">{modelData.fileName}</p>
          </div>

          <div className="info-item">
            <label>Controls</label>
            <div className="toggle-group">
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={autoRotate}
                  onChange={(e) => setAutoRotate(e.target.checked)}
                />
                <span>Auto Rotate</span>
              </label>
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={showGrid}
                  onChange={(e) => setShowGrid(e.target.checked)}
                />
                <span>Show Grid</span>
              </label>
            </div>
          </div>

          <button className="screenshot-btn" onClick={handleScreenshot}>
            📸 Screenshot
          </button>
        </div>
      ) : (
        <p className="placeholder">
          {modelData ? '⏳ Loading model data...' : 'No model loaded'}
        </p>
      )}
    </aside>
  );
}

export default Sidebar;
