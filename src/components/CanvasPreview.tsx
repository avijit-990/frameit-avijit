import React, { useRef, useState, useEffect } from 'react';
import { FrameAdjustments, FrameDefinition } from '../types';
import { Maximize2, Move, RotateCcw } from 'lucide-react';

interface CanvasPreviewProps {
  uploadedImage: HTMLImageElement | null;
  selectedFrame: FrameDefinition;
  adjustments: FrameAdjustments;
  setAdjustments: React.Dispatch<React.SetStateAction<FrameAdjustments>>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

export const CanvasPreview: React.FC<CanvasPreviewProps> = ({
  uploadedImage,
  selectedFrame,
  adjustments,
  setAdjustments,
  canvasRef
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const originalPan = useRef({ x: 0, y: 0 });

  // Map aspect ratio representation to resolution values
  const getDims = () => {
    switch (adjustments.aspectRatio) {
      case '1:1': return { w: 1080, h: 1080 };
      case '4:5': return { w: 1080, h: 1350 };
      case '16:9': return { w: 1920, h: 1080 };
      case '3:4': return { w: 960, h: 1280 };
      default: return { w: 1080, h: 1080 };
    }
  };

  const { w: canvasWidth, h: canvasHeight } = getDims();

  // Draw loop whenever dependencies update
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Rescale bounding boxes according to ratio
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    // Apply soft neutral background behind transparent/cropped parts of photos
    ctx.fillStyle = '#0a0a09';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    if (uploadedImage) {
      ctx.save();
      
      const centerX = canvasWidth / 2;
      const centerY = canvasHeight / 2;
      
      // Shift context origin to center + user's customized panning values
      ctx.translate(centerX + adjustments.panX, centerY + adjustments.panY);
      
      const imgW = uploadedImage.width;
      const imgH = uploadedImage.height;
      const scaleMult = adjustments.zoom / 100;
      
      // Calculate cover factor (scale so the photo covers the canvas safely)
      const ratioX = canvasWidth / imgW;
      const ratioY = canvasHeight / imgH;
      const baseScale = Math.max(ratioX, ratioY);
      
      const drawWidth = imgW * baseScale * scaleMult;
      const drawHeight = imgH * baseScale * scaleMult;

      ctx.drawImage(
        uploadedImage,
        -drawWidth / 2,
        -drawHeight / 2,
        drawWidth,
        drawHeight
      );
      
      ctx.restore();
    } else {
      // Elegant minimalist placeholder background inside the virtual framing system
      ctx.fillStyle = '#11100e';
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      // Accent border
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.12)';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 12]);
      ctx.strokeRect(30, 30, canvasWidth - 60, canvasHeight - 60);
      ctx.setLineDash([]);

      // Aesthetic cross hairs in preview center
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.2)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(canvasWidth/2 - 30, canvasHeight/2);
      ctx.lineTo(canvasWidth/2 + 30, canvasHeight/2);
      ctx.moveTo(canvasWidth/2, canvasHeight/2 - 30);
      ctx.lineTo(canvasWidth/2, canvasHeight/2 + 30);
      ctx.stroke();
    }

    // Overlay Selected Frame (applied using custom blend modes)
    ctx.save();
    ctx.globalCompositeOperation = adjustments.blendMode;
    selectedFrame.draw(ctx, canvasWidth, canvasHeight, adjustments.opacity);
    ctx.restore();

  }, [uploadedImage, selectedFrame, adjustments, canvasWidth, canvasHeight, canvasRef]);

  // Ref-based wheel event listening for preventing window-panning scrolls safely
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const preventDefaultScroll = (e: WheelEvent) => {
      if (uploadedImage) {
        e.preventDefault();
      }
    };
    canvas.addEventListener('wheel', preventDefaultScroll, { passive: false });
    return () => {
      canvas.removeEventListener('wheel', preventDefaultScroll);
    };
  }, [uploadedImage, canvasRef]);

  // Wheel zoom handler
  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    if (!uploadedImage) return;
    const zoomStep = 4;
    const delta = e.deltaY;
    setAdjustments(prev => {
      const nextZoom = Math.min(Math.max(100, prev.zoom - (delta > 0 ? zoomStep : -zoomStep)), 400);
      return {
        ...prev,
        zoom: nextZoom
      };
    });
  };

  // Drag pan handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!uploadedImage) return;
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY };
    originalPan.current = { x: adjustments.panX, y: adjustments.panY };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging || !uploadedImage) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;

    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      // Translate the CSS screen drag dimensions into backing virtual high-res coordinates
      const scaleX = canvasWidth / rect.width;
      const scaleY = canvasHeight / rect.height;

      setAdjustments(prev => ({
        ...prev,
        panX: originalPan.current.x + dx * scaleX,
        panY: originalPan.current.y + dy * scaleY
      }));
    }
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  // Mobile finger drag pan
  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!uploadedImage || e.touches.length === 0) return;
    setIsDragging(true);
    const touch = e.touches[0];
    dragStart.current = { x: touch.clientX, y: touch.clientY };
    originalPan.current = { x: adjustments.panX, y: adjustments.panY };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDragging || !uploadedImage || e.touches.length === 0) return;
    const touch = e.touches[0];
    const dx = touch.clientX - dragStart.current.x;
    const dy = touch.clientY - dragStart.current.y;

    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvasWidth / rect.width;
      const scaleY = canvasHeight / rect.height;

      setAdjustments(prev => ({
        ...prev,
        panX: originalPan.current.x + dx * scaleX,
        panY: originalPan.current.y + dy * scaleY
      }));
    }
  };

  const handleDoubleClick = () => {
    if (!uploadedImage) return;
    setAdjustments(prev => ({
      ...prev,
      panX: 0,
      panY: 0,
      zoom: 100
    }));
  };

  return (
    <div 
      ref={containerRef} 
      className="relative w-full max-w-lg lg:max-w-2xl mx-auto aspect-square flex items-center justify-center p-3 sm:p-6 bg-[#0c0b09] rounded-2xl border border-[#231f1a]/80 shadow-[0_16px_40px_rgba(0,0,0,0.8)]"
      id="canvas-preview-container"
    >
      {/* Underlying museum shadow background */}
      <div className="absolute inset-0 bg-radial from-transparent to-[#040404] pointer-events-none rounded-2xl" />

      {/* Frame canvas wrapper handles aspect ratios beautifully */}
      <div 
        className="relative w-full max-h-[70vh] flex items-center justify-center transition-all duration-300"
        style={{
          aspectRatio: adjustments.aspectRatio === '1:1' ? '1/1' :
                       adjustments.aspectRatio === '4:5' ? '4/5' :
                       adjustments.aspectRatio === '16:9' ? '16/9' : '3/4'
        }}
      >
        <canvas
          id="frameit-main-canvas"
          ref={canvasRef}
          width={canvasWidth}
          height={canvasHeight}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleMouseUpOrLeave}
          onDoubleClick={handleDoubleClick}
          onWheel={handleWheel}
          className={`w-full h-full object-contain bg-[#111] shadow-2xl transition-all rounded-lg border border-neutral-900 ${
            uploadedImage ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
          }`}
          title="Interactive framing preview. Click and drag to position. Scroll to scale."
        />

        {/* Hover guidance tooltip */}
        {uploadedImage && (
          <div className="absolute top-3 right-3 flex gap-1.5 opacity-0 hover:opacity-100 transition-opacity duration-300 bg-black/80 backdrop-blur-md border border-[#d4af37]/40 px-2 py-1.5 rounded-md text-[10px] text-gray-300 pointer-events-none">
            <Move className="w-3 h-3 text-[#d4af37]" />
            <span>Drag photo • Scroll zoom</span>
          </div>
        )}

        {/* Floating Zoom and Spec details badge in bottom-left corner of the canvas as specified */}
        <div 
          className="absolute bottom-4 left-4 flex gap-3 items-center px-3 py-1.5 rounded bg-black/80 backdrop-blur-md border border-[#2a2621] shadow-lg text-[11px] font-mono select-none"
          id="canvas-badge-info"
        >
          <div className="flex items-center gap-1.5 text-[#d4af37]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37] animate-pulse"></span>
            <span>ZOOM:</span>
            <span className="font-semibold text-white">{adjustments.zoom}%</span>
          </div>
          <div className="w-[1px] h-3 bg-neutral-800" />
          <div className="text-gray-400">
            {canvasWidth} x {canvasHeight}
          </div>
          <div className="w-[1px] h-3 bg-neutral-800 hidden sm:block" />
          <div className="text-gray-400 font-semibold hidden sm:block text-[10px]">
            {adjustments.aspectRatio} STYLE
          </div>
        </div>

        {/* Highlight ring for active dragging */}
        {isDragging && (
          <div className="absolute inset-0 border-2 border-[#d4af37]/40 pointer-events-none rounded-lg animate-pulse" />
        )}
      </div>
    </div>
  );
};
