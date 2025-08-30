import React, { useRef, useEffect, useState, useCallback } from 'react';

interface RetroPixelationEditorProps {
  imageUrl: string;
}

export function RetroPixelationEditor({ imageUrl }: RetroPixelationEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const originalImageRef = useRef<HTMLImageElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pixelSize, setPixelSize] = useState(8);
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [appliedPixelSize, setAppliedPixelSize] = useState(8);
  const [currentImageUrl, setCurrentImageUrl] = useState(imageUrl);

  // Load and draw the original image
  const loadImage = useCallback(() => {
    const canvas = canvasRef.current;
    const img = originalImageRef.current;
    
    if (!canvas || !img) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size to match container while maintaining aspect ratio
    const containerWidth = 480;
    const containerHeight = 320;
    
    img.onload = () => {
      const aspectRatio = img.width / img.height;
      let drawWidth, drawHeight;
      
      if (aspectRatio > containerWidth / containerHeight) {
        drawWidth = containerWidth;
        drawHeight = containerWidth / aspectRatio;
      } else {
        drawHeight = containerHeight;
        drawWidth = containerHeight * aspectRatio;
      }
      
      canvas.width = drawWidth;
      canvas.height = drawHeight;
      
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0, drawWidth, drawHeight);
      setIsImageLoaded(true);
    };
    
    img.src = currentImageUrl;
  }, [currentImageUrl]);

  // Apply pixelation effect
  const applyPixelation = useCallback((size: number) => {
    const canvas = canvasRef.current;
    const img = originalImageRef.current;
    
    if (!canvas || !img || !isImageLoaded) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    
    // Clear canvas and redraw original image
    ctx.clearRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0, width, height);
    
    // Apply pixelation
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    
    for (let y = 0; y < height; y += size) {
      for (let x = 0; x < width; x += size) {
        // Get the color of the top-left pixel of this block
        const pixelIndex = (y * width + x) * 4;
        const r = data[pixelIndex];
        const g = data[pixelIndex + 1];
        const b = data[pixelIndex + 2];
        const a = data[pixelIndex + 3];
        
        // Fill the entire block with this color
        for (let dy = 0; dy < size && y + dy < height; dy++) {
          for (let dx = 0; dx < size && x + dx < width; dx++) {
            const targetIndex = ((y + dy) * width + (x + dx)) * 4;
            data[targetIndex] = r;
            data[targetIndex + 1] = g;
            data[targetIndex + 2] = b;
            data[targetIndex + 3] = a;
          }
        }
      }
    }
    
    ctx.putImageData(imageData, 0, 0);
  }, [isImageLoaded]);

  // Handle slider change
  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    setPixelSize(value);
    applyPixelation(value);
  };

  // Handle file import
  const handleImportImage = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setCurrentImageUrl(url);
      setIsImageLoaded(false);
    }
  };

  // Apply the current pixelation permanently
  const handleApply = () => {
    setAppliedPixelSize(pixelSize);
  };

  // Export the pixelated image as PNG
  const handleExport = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pixelated-image-${pixelSize}px.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    }, 'image/png');
  };

  useEffect(() => {
    loadImage();
  }, [loadImage]);

  useEffect(() => {
    if (isImageLoaded) {
      applyPixelation(pixelSize);
    }
  }, [pixelSize, isImageLoaded, applyPixelation]);

  return (
    <div className="retro-window">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');
        
        .retro-window {
          width: 600px;
          background: #f0f0f0;
          border: 3px solid;
          border-color: #white #808080 #808080 #white;
          font-family: 'Orbitron', monospace;
          box-shadow: 2px 2px 0px #808080;
        }
        
        .retro-titlebar {
          background: linear-gradient(90deg, #ffb3d9 0%, #b3d9ff 50%, #d9b3ff 100%);
          border-bottom: 2px solid #808080;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 8px;
        }
        
        .retro-title {
          color: #000;
          font-weight: 700;
          font-size: 14px;
          letter-spacing: 1px;
        }
        
        .retro-close-btn {
          width: 20px;
          height: 16px;
          background: #c0c0c0;
          border: 2px solid;
          border-color: #white #808080 #808080 #white;
          font-size: 10px;
          font-weight: bold;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .retro-close-btn:active {
          border-color: #808080 #white #white #808080;
        }
        
        .retro-content {
          padding: 16px;
          background: #f0f0f0;
        }
        
        .retro-preview-area {
          background: #e0e0e0;
          border: 2px solid;
          border-color: #808080 #white #white #808080;
          padding: 8px;
          margin-bottom: 16px;
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 340px;
          position: relative;
        }
        
        .retro-canvas {
          border: 1px solid #808080;
          image-rendering: pixelated;
          image-rendering: -moz-crisp-edges;
          image-rendering: crisp-edges;
        }
        
        .retro-slider-container {
          background: #e0e0e0;
          border: 2px solid;
          border-color: #808080 #white #white #808080;
          padding: 12px;
          margin-bottom: 16px;
        }
        
        .retro-slider-label {
          font-size: 12px;
          font-weight: bold;
          color: #000;
          margin-bottom: 8px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .retro-value-display {
          background: #fff;
          border: 1px solid #808080;
          padding: 2px 6px;
          font-size: 12px;
          color: #000;
        }
        
        .retro-slider {
          width: 100%;
          height: 8px;
          background: #c0c0c0;
          border: 1px solid;
          border-color: #808080 #white #white #808080;
          outline: none;
          appearance: none;
        }
        
        .retro-slider::-webkit-slider-thumb {
          appearance: none;
          width: 20px;
          height: 20px;
          background: #ffff99;
          border: 2px solid;
          border-color: #white #808080 #808080 #white;
          cursor: pointer;
        }
        
        .retro-slider::-webkit-slider-thumb:active {
          border-color: #808080 #white #white #808080;
        }
        
        .retro-buttons {
          display: flex;
          gap: 8px;
          justify-content: center;
        }
        
        .retro-button {
          background: #c0c0c0;
          border: 2px solid;
          border-color: #white #808080 #808080 #white;
          padding: 8px 16px;
          font-family: 'Orbitron', monospace;
          font-size: 12px;
          font-weight: bold;
          color: #000;
          cursor: pointer;
          transition: none;
        }
        
        .retro-button:hover {
          background: #d0d0d0;
        }
        
        .retro-button:active {
          border-color: #808080 #white #white #808080;
          background: #b0b0b0;
        }
        
        .retro-button.primary {
          background: #ffb3d9;
        }
        
        .retro-button.primary:hover {
          background: #ffc3e3;
        }
        
        .retro-button.secondary {
          background: #b3d9ff;
        }
        
        .retro-button.secondary:hover {
          background: #c3e3ff;
        }
        
        .retro-decorations {
          position: absolute;
          top: 8px;
          right: 8px;
          display: flex;
          gap: 4px;
        }
        
        .retro-icon {
          width: 16px;
          height: 16px;
          background: #ffff99;
          border: 1px solid #808080;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
        }
        
        .retro-status {
          margin-top: 8px;
          padding: 4px 8px;
          background: #fff;
          border: 1px solid #808080;
          font-size: 11px;
          color: #000;
          text-align: center;
        }
      `}</style>
      
      {/* Title Bar */}
      <div className="retro-titlebar">
        <div className="retro-title">PIXELATION TOOL</div>
        <div className="retro-close-btn">×</div>
      </div>
      
      {/* Main Content */}
      <div className="retro-content">
        {/* Preview Area */}
        <div className="retro-preview-area">
          <canvas 
            ref={canvasRef}
            className="retro-canvas"
          />
          <img 
            ref={originalImageRef}
            className="hidden"
            alt="Original"
            crossOrigin="anonymous"
          />
          
          {/* Decorative Icons */}
          <div className="retro-decorations">
            <div className="retro-icon">♪</div>
            <div className="retro-icon">✦</div>
            <div className="retro-icon">♫</div>
          </div>
        </div>
        
        {/* Slider Controls */}
        <div className="retro-slider-container">
          <div className="retro-slider-label">
            <span>PIXEL SIZE</span>
            <span className="retro-value-display">{pixelSize}px</span>
          </div>
          <input
            type="range"
            min="1"
            max="50"
            value={pixelSize}
            onChange={handleSliderChange}
            className="retro-slider"
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#666', marginTop: '4px' }}>
            <span>1px</span>
            <span>50px</span>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="retro-buttons">
          <button 
            onClick={handleImportImage}
            className="retro-button primary"
          >
            IMPORT IMAGE
          </button>
          <button 
            onClick={handleApply}
            className="retro-button secondary"
          >
            APPLY
          </button>
          <button 
            onClick={handleExport}
            className="retro-button"
          >
            EXPORT PNG
          </button>
        </div>
        
        {/* Status */}
        {appliedPixelSize !== pixelSize && isImageLoaded && (
          <div className="retro-status">
            PREVIEW MODE - CLICK APPLY TO CONFIRM CHANGES
          </div>
        )}
      </div>
      
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
    </div>
  );
}