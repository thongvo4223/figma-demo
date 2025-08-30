import React, { useRef, useEffect, useState, useCallback } from 'react';
import { X } from 'lucide-react';

interface DigitalPixelEditorProps {
  imageUrl: string;
}

export function DigitalPixelEditor({ imageUrl }: DigitalPixelEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const originalImageRef = useRef<HTMLImageElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pixelSize, setPixelSize] = useState(8);
  const [grain, setGrain] = useState(0);
  const [saturationContrast, setSaturationContrast] = useState(100);
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [appliedEffects, setAppliedEffects] = useState({
    pixelSize: 8,
    grain: 0,
    saturationContrast: 100
  });
  const [currentImageUrl, setCurrentImageUrl] = useState(imageUrl);

  // Load and draw the original image
  const loadImage = useCallback(() => {
    const canvas = canvasRef.current;
    const img = originalImageRef.current;
    
    if (!canvas || !img) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size to match container while maintaining aspect ratio
    const containerWidth = 600;
    const containerHeight = 400;
    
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

  // Apply all effects to the canvas
  const applyEffects = useCallback((effects: { pixelSize: number; grain: number; saturationContrast: number }) => {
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
    
    // Get image data for manipulation
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    
    // Apply pixelation
    if (effects.pixelSize > 1) {
      for (let y = 0; y < height; y += effects.pixelSize) {
        for (let x = 0; x < width; x += effects.pixelSize) {
          const pixelIndex = (y * width + x) * 4;
          const r = data[pixelIndex];
          const g = data[pixelIndex + 1];
          const b = data[pixelIndex + 2];
          const a = data[pixelIndex + 3];
          
          for (let dy = 0; dy < effects.pixelSize && y + dy < height; dy++) {
            for (let dx = 0; dx < effects.pixelSize && x + dx < width; dx++) {
              const targetIndex = ((y + dy) * width + (x + dx)) * 4;
              data[targetIndex] = r;
              data[targetIndex + 1] = g;
              data[targetIndex + 2] = b;
              data[targetIndex + 3] = a;
            }
          }
        }
      }
    }
    
    // Apply grain and saturation/contrast
    for (let i = 0; i < data.length; i += 4) {
      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];
      
      // Apply saturation/contrast
      if (effects.saturationContrast !== 100) {
        const factor = effects.saturationContrast / 100;
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        
        r = Math.min(255, Math.max(0, gray + factor * (r - gray)));
        g = Math.min(255, Math.max(0, gray + factor * (g - gray)));
        b = Math.min(255, Math.max(0, gray + factor * (b - gray)));
        
        // Contrast adjustment
        const contrast = (factor - 1) * 0.5 + 1;
        r = Math.min(255, Math.max(0, (r - 128) * contrast + 128));
        g = Math.min(255, Math.max(0, (g - 128) * contrast + 128));
        b = Math.min(255, Math.max(0, (b - 128) * contrast + 128));
      }
      
      // Apply grain
      if (effects.grain > 0) {
        const grainAmount = (effects.grain / 100) * 50;
        const noise = (Math.random() - 0.5) * grainAmount;
        r = Math.min(255, Math.max(0, r + noise));
        g = Math.min(255, Math.max(0, g + noise));
        b = Math.min(255, Math.max(0, b + noise));
      }
      
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
    }
    
    ctx.putImageData(imageData, 0, 0);
  }, [isImageLoaded]);

  // Handle slider changes
  const handlePixelSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    setPixelSize(value);
    applyEffects({ pixelSize: value, grain, saturationContrast });
  };

  const handleGrainChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    setGrain(value);
    applyEffects({ pixelSize, grain: value, saturationContrast });
  };

  const handleSaturationContrastChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    setSaturationContrast(value);
    applyEffects({ pixelSize, grain, saturationContrast: value });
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

  // Apply effects permanently
  const handleApply = () => {
    setAppliedEffects({ pixelSize, grain, saturationContrast });
  };

  // Export the edited image as PNG
  const handleExport = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `edited-image-${pixelSize}px-${grain}grain-${saturationContrast}sat.png`;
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
      applyEffects({ pixelSize, grain, saturationContrast });
    }
  }, [pixelSize, grain, saturationContrast, isImageLoaded, applyEffects]);

  const hasChanges = appliedEffects.pixelSize !== pixelSize || 
                   appliedEffects.grain !== grain || 
                   appliedEffects.saturationContrast !== saturationContrast;

  return (
    <div className="digital-editor">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');
        
        .digital-editor {
          width: 800px;
          background: #000000;
          border: 2px solid #ff0000;
          font-family: 'Orbitron', monospace;
          box-shadow: 0 0 20px rgba(255, 0, 0, 0.3);
        }
        
        .digital-titlebar {
          background: #000000;
          border-bottom: 2px solid #ff0000;
          height: 50px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 20px;
          position: relative;
        }
        
        .digital-titlebar::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(90deg, transparent 0%, #ff0000 50%, transparent 100%);
          opacity: 0.1;
        }
        
        .digital-title {
          color: #ffffff;
          font-weight: 900;
          font-size: 20px;
          letter-spacing: 2px;
          text-transform: uppercase;
          text-shadow: 0 0 10px #ff0000;
        }
        
        .digital-close-btn {
          width: 30px;
          height: 30px;
          background: #ff0000;
          border: none;
          color: #ffffff;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }
        
        .digital-close-btn:hover {
          background: #ffffff;
          color: #000000;
          box-shadow: 0 0 10px #ff0000;
        }
        
        .digital-content {
          padding: 24px;
          background: #000000;
          position: relative;
        }
        
        .digital-preview-area {
          background: #111111;
          border: 2px solid #333333;
          padding: 20px;
          margin-bottom: 24px;
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 420px;
          position: relative;
          overflow: hidden;
        }
        
        .digital-preview-area::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-image: 
            radial-gradient(circle at 20% 30%, #ffffff 1px, transparent 1px),
            radial-gradient(circle at 60% 70%, #ffffff 1px, transparent 1px),
            radial-gradient(circle at 85% 20%, #ffffff 1px, transparent 1px),
            radial-gradient(circle at 15% 80%, #ffffff 1px, transparent 1px),
            radial-gradient(circle at 45% 45%, #ffffff 1px, transparent 1px),
            radial-gradient(circle at 75% 15%, #ffffff 1px, transparent 1px),
            radial-gradient(circle at 25% 60%, #ffffff 1px, transparent 1px),
            radial-gradient(circle at 90% 85%, #ffffff 1px, transparent 1px);
          background-size: 100px 100px, 150px 150px, 120px 120px, 80px 80px, 200px 200px, 160px 160px, 110px 110px, 180px 180px;
          opacity: 0.1;
          pointer-events: none;
        }
        
        .digital-canvas {
          border: 1px solid #ff0000;
          image-rendering: pixelated;
          image-rendering: -moz-crisp-edges;
          image-rendering: crisp-edges;
          box-shadow: 0 0 15px rgba(255, 0, 0, 0.3);
        }
        
        .digital-controls {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        
        .digital-slider-group {
          background: #111111;
          border: 1px solid #333333;
          padding: 16px;
        }
        
        .digital-slider-label {
          font-size: 14px;
          font-weight: 700;
          color: #ffffff;
          margin-bottom: 12px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        
        .digital-value-display {
          background: #000000;
          border: 1px solid #ff0000;
          padding: 4px 8px;
          font-size: 12px;
          color: #ff0000;
          font-weight: 700;
          min-width: 60px;
          text-align: center;
        }
        
        .digital-slider {
          width: 100%;
          height: 6px;
          background: #333333;
          border: none;
          outline: none;
          appearance: none;
          cursor: pointer;
        }
        
        .digital-slider::-webkit-slider-thumb {
          appearance: none;
          width: 20px;
          height: 20px;
          background: #ff0000;
          border: 2px solid #ffffff;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .digital-slider::-webkit-slider-thumb:hover {
          background: #ffffff;
          border: 2px solid #ff0000;
          box-shadow: 0 0 10px #ff0000;
        }
        
        .digital-slider::-moz-range-thumb {
          width: 20px;
          height: 20px;
          background: #ff0000;
          border: 2px solid #ffffff;
          cursor: pointer;
          border-radius: 0;
        }
        
        .digital-buttons {
          display: flex;
          gap: 16px;
          justify-content: center;
          margin-top: 24px;
        }
        
        .digital-button {
          background: #ff0000;
          border: none;
          padding: 12px 24px;
          font-family: 'Orbitron', monospace;
          font-size: 14px;
          font-weight: 700;
          color: #ffffff;
          cursor: pointer;
          transition: all 0.2s ease;
          text-transform: uppercase;
          letter-spacing: 1px;
          min-width: 140px;
        }
        
        .digital-button:hover {
          background: #000000;
          color: #ffffff;
          border: 2px solid #ff0000;
          box-shadow: 0 0 15px rgba(255, 0, 0, 0.5);
        }
        
        .digital-status {
          margin-top: 16px;
          padding: 8px 16px;
          background: #111111;
          border: 1px solid #ff0000;
          font-size: 12px;
          color: #ff0000;
          text-align: center;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        
        .digital-slider-track {
          display: flex;
          justify-content: space-between;
          font-size: 10px;
          color: #666666;
          margin-top: 4px;
        }
      `}</style>
      
      {/* Title Bar */}
      <div className="digital-titlebar">
        <div className="digital-title">Pixel Editor</div>
        <button className="digital-close-btn">
          <X size={16} />
        </button>
      </div>
      
      {/* Main Content */}
      <div className="digital-content">
        {/* Preview Area */}
        <div className="digital-preview-area">
          <canvas 
            ref={canvasRef}
            className="digital-canvas"
          />
          <img 
            ref={originalImageRef}
            className="hidden"
            alt="Original"
            crossOrigin="anonymous"
          />
        </div>
        
        {/* Controls */}
        <div className="digital-controls">
          {/* Pixelation Slider */}
          <div className="digital-slider-group">
            <div className="digital-slider-label">
              <span>Pixelation</span>
              <span className="digital-value-display">{pixelSize}px</span>
            </div>
            <input
              type="range"
              min="1"
              max="50"
              value={pixelSize}
              onChange={handlePixelSizeChange}
              className="digital-slider"
            />
            <div className="digital-slider-track">
              <span>1px</span>
              <span>50px</span>
            </div>
          </div>
          
          {/* Grain Slider */}
          <div className="digital-slider-group">
            <div className="digital-slider-label">
              <span>Grain</span>
              <span className="digital-value-display">{grain}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={grain}
              onChange={handleGrainChange}
              className="digital-slider"
            />
            <div className="digital-slider-track">
              <span>0%</span>
              <span>100%</span>
            </div>
          </div>
          
          {/* Saturation/Contrast Slider */}
          <div className="digital-slider-group">
            <div className="digital-slider-label">
              <span>Saturation/Contrast</span>
              <span className="digital-value-display">{saturationContrast}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="200"
              value={saturationContrast}
              onChange={handleSaturationContrastChange}
              className="digital-slider"
            />
            <div className="digital-slider-track">
              <span>0%</span>
              <span>200%</span>
            </div>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="digital-buttons">
          <button 
            onClick={handleImportImage}
            className="digital-button"
          >
            Import Image
          </button>
          <button 
            onClick={handleApply}
            className="digital-button"
          >
            Apply
          </button>
          <button 
            onClick={handleExport}
            className="digital-button"
          >
            Export PNG
          </button>
        </div>
        
        {/* Status */}
        {hasChanges && isImageLoaded && (
          <div className="digital-status">
            Preview Mode - Click Apply to Confirm Changes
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