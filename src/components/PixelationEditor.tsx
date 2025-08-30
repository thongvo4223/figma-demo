import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { Card } from './ui/card';

interface PixelationEditorProps {
  imageUrl: string;
}

export function PixelationEditor({ imageUrl }: PixelationEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const originalImageRef = useRef<HTMLImageElement>(null);
  const [pixelSize, setPixelSize] = useState([8]);
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [appliedPixelSize, setAppliedPixelSize] = useState(8);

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
      
      ctx.drawImage(img, 0, 0, drawWidth, drawHeight);
      setIsImageLoaded(true);
    };
    
    img.src = imageUrl;
  }, [imageUrl]);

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

  // Handle slider change for live preview
  const handleSliderChange = (value: number[]) => {
    setPixelSize(value);
    applyPixelation(value[0]);
  };

  // Apply the current pixelation permanently
  const handleApply = () => {
    setAppliedPixelSize(pixelSize[0]);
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
        a.download = `pixelated-image-${pixelSize[0]}px.png`;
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
      applyPixelation(pixelSize[0]);
    }
  }, [pixelSize, isImageLoaded, applyPixelation]);

  return (
    <div className="w-full max-w-4xl mx-auto p-6 space-y-6">
      {/* Title and Description */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-white">Pixelation Tool</h1>
        <p className="text-gray-400 max-w-md mx-auto">
          Transform your images with customizable pixelation effects. Adjust the pixel size and export your creation.
        </p>
      </div>

      {/* Main Canvas Area */}
      <Card className="bg-gray-900 border-gray-700 p-6">
        <div className="flex justify-center items-center min-h-[400px] bg-gray-800 rounded-lg border border-gray-600">
          <canvas 
            ref={canvasRef}
            className="max-w-full max-h-full rounded-lg shadow-lg"
            style={{ 
              filter: 'drop-shadow(0 10px 25px rgba(0, 0, 0, 0.5))',
            }}
          />
          <img 
            ref={originalImageRef}
            className="hidden"
            alt="Original"
            crossOrigin="anonymous"
          />
        </div>
      </Card>

      {/* Controls */}
      <Card className="bg-gray-900 border-gray-700 p-6">
        <div className="space-y-6">
          {/* Pixel Size Slider */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium text-gray-300">
                Pixel Size
              </label>
              <span className="text-sm text-gray-400 bg-gray-800 px-3 py-1 rounded-full border border-gray-600">
                {pixelSize[0]}px
              </span>
            </div>
            <div className="relative px-2">
              <style>{`
                .glow-slider [data-orientation="horizontal"] {
                  position: relative;
                  height: 6px;
                  background: rgb(55, 65, 81);
                  border-radius: 9999px;
                }
                .glow-slider [data-orientation="horizontal"] > span[data-orientation="horizontal"] {
                  background: linear-gradient(90deg, #3b82f6, #8b5cf6);
                  border-radius: 9999px;
                  height: 100%;
                }
                .glow-slider button {
                  width: 20px;
                  height: 20px;
                  background: white;
                  border: 2px solid #3b82f6;
                  border-radius: 50%;
                  box-shadow: 0 0 20px rgba(59, 130, 246, 0.6), 0 4px 8px rgba(0, 0, 0, 0.2);
                  transition: all 0.2s ease;
                }
                .glow-slider button:hover {
                  box-shadow: 0 0 30px rgba(59, 130, 246, 0.8), 0 6px 12px rgba(0, 0, 0, 0.3);
                  transform: scale(1.1);
                }
                .glow-slider button:focus {
                  box-shadow: 0 0 30px rgba(59, 130, 246, 0.8), 0 6px 12px rgba(0, 0, 0, 0.3);
                  outline: none;
                }
              `}</style>
              <Slider
                value={pixelSize}
                onValueChange={handleSliderChange}
                max={50}
                min={1}
                step={1}
                className="w-full glow-slider"
              />
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>1px</span>
              <span>50px</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-center">
            <Button
              onClick={handleApply}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-blue-500/25"
            >
              Apply
            </Button>
            <Button
              onClick={handleExport}
              variant="outline"
              className="border-gray-600 text-gray-300 hover:bg-gray-800 hover:border-gray-500 px-6 py-2 rounded-lg transition-all duration-200 transform hover:scale-105"
            >
              Export PNG
            </Button>
          </div>
        </div>
      </Card>

      {/* Status */}
      {appliedPixelSize !== pixelSize[0] && isImageLoaded && (
        <div className="text-center text-sm text-yellow-400">
          Preview mode - Click "Apply" to confirm changes
        </div>
      )}
    </div>
  );
}