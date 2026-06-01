import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, 
  Trash2, 
  RotateCcw, 
  Download, 
  Check, 
  Sliders, 
  SlidersHorizontal,
  Image as ImageIcon, 
  FileCheck,
  ChevronDown,
  Info
} from 'lucide-react';
import { FRAMES } from './frames';
import { FrameAdjustments, OutputFormat } from './types';
import { CanvasPreview } from './components/CanvasPreview';
import { motion, AnimatePresence } from 'motion/react';

const DEFAULT_ADJUSTMENTS: FrameAdjustments = {
  zoom: 100,
  opacity: 100,
  blendMode: 'source-over',
  panX: 0,
  panY: 0,
  outputFormat: 'png',
  quality: 95,
  aspectRatio: '1:1'
};

export default function App() {
  const [adjustments, setAdjustments] = useState<FrameAdjustments>(DEFAULT_ADJUSTMENTS);
  const [selectedFrameId, setSelectedFrameId] = useState<string>('gold-classic');
  const [uploadedImage, setUploadedImage] = useState<HTMLImageElement | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Collapsible sidebar sections state
  const [activeSections, setActiveSections] = useState({
    upload: true,
    choose: true,
    adjust: true,
    export: true
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const toggleSection = (section: keyof typeof activeSections) => {
    setActiveSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  // Safe Image file loading
  const handleFileProcess = (file: File) => {
    if (!file) return;
    if (!file.type.match('image.*')) {
      setUploadError('Please select an image file (PNG, JPG, JPEG, WEBP).');
      return;
    }
    setUploadError(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        setUploadedImage(img);
        // Center-align photo and reset custom pans
        setAdjustments(prev => ({
          ...prev,
          panX: 0,
          panY: 0,
          zoom: 100
        }));
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const triggerFileSelection = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileProcess(e.target.files[0]);
    }
  };

  // Reset Adjustments
  const handleResetAdjustments = () => {
    setAdjustments({
      ...DEFAULT_ADJUSTMENTS,
      aspectRatio: adjustments.aspectRatio,
      outputFormat: adjustments.outputFormat
    });
  };

  // Clear workspace
  const handleClearImage = () => {
    setUploadedImage(null);
    setAdjustments(DEFAULT_ADJUSTMENTS);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // High quality file downloaded from Canvas
  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dateStr = new Date().toISOString().slice(0, 10);
    const sFrame = FRAMES.find(f => f.id === selectedFrameId) || FRAMES[0];
    const frameNameClean = sFrame.name.toLowerCase().replace(/\s+/g, '-');
    const ext = adjustments.outputFormat;
    
    // Create direct save link trigger
    const fileName = `frameit-${frameNameClean}-${dateStr}.${ext}`;
    const mimeMap = {
      png: 'image/png',
      jpg: 'image/jpeg',
      webp: 'image/webp'
    };
    const mimeType = mimeMap[adjustments.outputFormat];
    const quality = adjustments.quality / 100;

    const dataUrl = canvas.toDataURL(mimeType, quality);

    const link = document.createElement('a');
    link.download = fileName;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getDims = () => {
    switch (adjustments.aspectRatio) {
      case '1:1': return { w: 1080, h: 1080 };
      case '4:5': return { w: 1080, h: 1350 };
      case '16:9': return { w: 1920, h: 1080 };
      case '3:4': return { w: 960, h: 1280 };
    }
  };
  const { w: widthVal, h: heightVal } = getDims();

  // Dynamic file size estimator
  const estimateFileSize = () => {
    const totalPixels = widthVal * heightVal;
    let baseBytesPerPixel = 0.12; 
    if (adjustments.outputFormat === 'png') {
      baseBytesPerPixel = 0.48;
    } else if (adjustments.outputFormat === 'webp') {
      baseBytesPerPixel = 0.08;
    }

    const qFactor = adjustments.quality / 100;
    const totalBytes = totalPixels * baseBytesPerPixel * (0.3 + 0.7 * qFactor);

    if (totalBytes > 1024 * 1024) {
      return `~${(totalBytes / (1024 * 1024)).toFixed(1)} MB`;
    } else {
      return `~${Math.round(totalBytes / 1024)} KB`;
    }
  };

  const activeFrame = FRAMES.find(f => f.id === selectedFrameId) || FRAMES[0];

  return (
    <div className="min-h-screen bg-[#050505] text-[#eae5db] flex flex-col selection:bg-[#d4af37] selection:text-black">
      
      {/* HEADER SECTION */}
      <header className="border-b border-[#231f1a]/80 bg-[#0c0b09]/95 py-6 px-4 backdrop-blur-md sticky top-0 z-40 transition-colors">
        <div className="max-w-7xl mx-auto flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-1.5"
          >
            <span className="text-xs tracking-[0.4em] text-[#d4af37] font-mono select-none">MUSEUM QUALITY</span>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-[#d4af37] via-[#fbf5b7] to-[#b89742] my-2 select-none"
          >
            FRAMEIT-Avijit
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-[10px] sm:text-xs tracking-[0.3em] font-sans font-light uppercase text-amber-100/55"
          >
            GIVE YOUR MEMORIES THE SPOTLIGHT THEY DESERVE
          </motion.p>
        </div>
      </header>

      {/* CORE WORKSPACE */}
      <main className="flex-1 w-full max-w-7xl mx-auto flex flex-col md:flex-row gap-6 p-4 sm:p-6 lg:p-8">
        
        {/* LEFT COLUMN: CONTROLS SIDEBAR (Fixed 350px width in desktop layout) */}
        <section 
          id="frameit-sidebar-controls"
          className="w-full md:w-[350px] shrink-0 flex flex-col gap-5 md:sticky md:top-24 h-auto md:h-[calc(100vh-160px)] md:max-h-[calc(100vh-160px)] overflow-y-auto pr-2 pb-10"
        >
          {/* SECTION 01: UPLOAD PHOTO */}
          <div className="bg-[#0c0b09] rounded-xl border border-[#231f1a] overflow-hidden shrink-0">
            <button 
              onClick={() => toggleSection('upload')}
              className="w-full px-4 py-3 min-h-[50px] flex items-center justify-between bg-[#13110e] border-b border-[#231f1a] hover:bg-[#1b1915] transition-colors shrink-0"
            >
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-[#d4af37] border border-[#d4af37]/35 px-1.5 py-0.5 rounded">01</span>
                <span className="font-semibold text-xs tracking-wider uppercase text-amber-50">Upload Photo</span>
              </div>
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${activeSections.upload ? '' : '-rotate-90'}`} />
            </button>

            <AnimatePresence initial={false}>
              {activeSections.upload && (
                <motion.div 
                  initial={{ height: 0 }}
                  animate={{ height: "auto" }}
                  exit={{ height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-4 flex flex-col gap-3">
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={triggerFileSelection}
                      className={`relative min-h-[142px] rounded-lg border border-dashed flex flex-col items-center justify-center p-4 text-center cursor-pointer transition-all duration-300 ${
                        isDragOver 
                          ? 'border-[#d4af37] bg-[#d4af37]/5 shadow-[0_0_15px_rgba(212,175,55,0.15)]' 
                          : 'border-[#2d271f] hover:border-[#d4af37]/50 hover:bg-[#12100d]'
                      }`}
                    >
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        accept="image/png, image/jpeg, image/jpg, image/webp"
                        className="hidden" 
                      />

                      {uploadedImage ? (
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-10 h-10 rounded-full bg-[#d4af37]/10 flex items-center justify-center text-[#d4af37]">
                            <FileCheck className="w-5 h-5" />
                          </div>
                          <span className="text-xs text-amber-100 font-medium tracking-wide">Photo Successfully Loaded</span>
                          <span className="text-[10px] text-gray-400 max-w-[200px] truncate">
                            {uploadedImage.width} x {uploadedImage.height} PX
                          </span>
                          <span className="text-[9px] text-[#d4af37]/80 hover:underline">Click here to swap photocard</span>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                          <Upload className="w-8 h-8 text-[#d4af37]/75 mb-1 animate-pulse" />
                          <span className="text-xs font-medium text-amber-50">Click or drag your photo here</span>
                          <span className="text-[9px] text-gray-500 uppercase tracking-widest mt-0.5">PNG • JPG • JPEG • WEBP</span>
                        </div>
                      )}
                    </div>
                    {uploadError && (
                      <div className="text-[10px] text-red-400 bg-red-950/20 border border-red-900/60 p-2.5 rounded flex items-center gap-2">
                        <span className="font-semibold select-none">!</span>
                        <span>{uploadError}</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* SECTION 02: CHOOSE FRAME */}
          <div className="bg-[#0c0b09] rounded-xl border border-[#231f1a] overflow-hidden shrink-0">
            <button 
              onClick={() => toggleSection('choose')}
              className="w-full px-4 py-3 min-h-[50px] flex items-center justify-between bg-[#13110e] border-b border-[#231f1a] hover:bg-[#1b1915] transition-colors shrink-0"
            >
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-[#d4af37] border border-[#d4af37]/35 px-1.5 py-0.5 rounded">02</span>
                <span className="font-semibold text-xs tracking-wider uppercase text-amber-50">Choose Frame</span>
              </div>
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${activeSections.choose ? '' : '-rotate-90'}`} />
            </button>

            <AnimatePresence initial={false}>
              {activeSections.choose && (
                <motion.div 
                  initial={{ height: 0 }}
                  animate={{ height: "auto" }}
                  exit={{ height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-4 flex flex-col gap-4 bg-[#0a0907]">
                    <div className="grid grid-cols-4 gap-2.5">
                      {FRAMES.map((f) => {
                        const isSelected = f.id === selectedFrameId;
                        return (
                          <button
                            key={f.id}
                            onClick={() => setSelectedFrameId(f.id)}
                            className={`group relative aspect-square rounded-md overflow-hidden bg-[#12110e] border transition-all duration-300 ${
                              isSelected 
                                ? 'border-[#d4af37] ring-1 ring-[#d4af37]/45' 
                                : 'border-[#231f1a] hover:border-gray-500'
                            }`}
                            title={`${f.name}: ${f.description}`}
                          >
                            {/* Render Thumbnail */}
                            <div className="w-full h-full scale-[1.02]">
                              {f.renderThumbnailSvg()}
                            </div>

                            {/* Hover overlay description */}
                            <div className="absolute inset-0 bg-black/75 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-1 pointer-events-none text-[8px] text-[#eae5db] text-center font-medium leading-tight select-none">
                              {f.name}
                            </div>

                            {/* Active Gold Checkmark icon indicator */}
                            {isSelected && (
                              <div className="absolute top-1 right-1 bg-black/90 p-0.5 rounded border border-[#d4af37]">
                                <Check className="w-2.5 h-2.5 text-[#d4af37]" />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    
                    {/* Selected Frame metadata display */}
                    <div className="p-3 bg-[#11100d] rounded-lg border border-[#231f1a]">
                      <div className="text-[11px] font-semibold text-[#d4af37] tracking-wider uppercase">
                        {activeFrame.name}
                      </div>
                      <div className="text-[9.5px] text-gray-400 font-light mt-1 leading-normal uppercase tracking-wide">
                        {activeFrame.description}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* SECTION 03: ADJUSTMENTS */}
          <div className="bg-[#0c0b09] rounded-xl border border-[#231f1a] overflow-hidden shrink-0">
            <button 
              onClick={() => toggleSection('adjust')}
              className="w-full px-4 py-3 min-h-[50px] flex items-center justify-between bg-[#13110e] border-b border-[#231f1a] hover:bg-[#1b1915] transition-colors shrink-0"
            >
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-[#d4af37] border border-[#d4af37]/35 px-1.5 py-0.5 rounded">03</span>
                <span className="font-semibold text-xs tracking-wider uppercase text-amber-50">Adjustments</span>
              </div>
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${activeSections.adjust ? '' : '-rotate-90'}`} />
            </button>

            <AnimatePresence initial={false}>
              {activeSections.adjust && (
                <motion.div 
                  initial={{ height: 0 }}
                  animate={{ height: "auto" }}
                  exit={{ height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-4 flex flex-col gap-4 bg-[#0a0907]">
                    {/* ASPECT RATIOS (Creative addition to complement sizes) */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider">Frame Aspect Style</label>
                      <div className="grid grid-cols-4 gap-1">
                        {(['1:1', '4:5', '16:9', '3:4'] as const).map((r) => (
                          <button
                            key={r}
                            onClick={() => {
                              setAdjustments(prev => ({ ...prev, aspectRatio: r }));
                            }}
                            className={`py-1 text-[10px] font-mono rounded border text-center font-bold tracking-wider transition-all uppercase ${
                              adjustments.aspectRatio === r 
                                ? 'bg-[#d4af37] text-black border-[#d4af37] shadow-md shadow-[#d4af37]/15' 
                                : 'border-[#231f1a] bg-neutral-900 text-gray-400 hover:text-white'
                            }`}
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* ZOOM SLIDER */}
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="font-semibold text-gray-400 uppercase tracking-wider">Photo Zoom</span>
                        <span className="font-mono font-semibold text-[#d4af37] tracking-wider">{adjustments.zoom}%</span>
                      </div>
                      <input 
                        type="range"
                        min="100"
                        max="300"
                        value={adjustments.zoom}
                        onChange={(e) => {
                          setAdjustments(prev => ({ ...prev, zoom: Number(e.target.value) }));
                        }}
                        className="w-full accent-[#d4af37] bg-[#231f1a] h-1.5 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>

                    {/* FRAME OPACITY SLIDER */}
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="font-semibold text-gray-400 uppercase tracking-wider">Frame Opacity</span>
                        <span className="font-mono font-semibold text-[#d4af37] tracking-wider">{adjustments.opacity}%</span>
                      </div>
                      <input 
                        type="range"
                        min="0"
                        max="100"
                        value={adjustments.opacity}
                        onChange={(e) => {
                          setAdjustments(prev => ({ ...prev, opacity: Number(e.target.value) }));
                        }}
                        className="w-full accent-[#d4af37] bg-[#231f1a] h-1.5 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>

                    {/* BLEND MODES */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider">Blend Layering Mode</label>
                      <select
                        value={adjustments.blendMode}
                        onChange={(e) => {
                          setAdjustments(prev => ({ 
                            ...prev, 
                            blendMode: e.target.value as GlobalCompositeOperation 
                          }));
                        }}
                        className="w-full bg-[#11100d] border border-[#231f1a] rounded px-2 py-1.5 text-xs text-amber-50 uppercase tracking-wide focus:border-[#d4af37] focus:outline-none"
                      >
                        <option value="source-over">Normal</option>
                        <option value="multiply">Multiply (Shadowy blend)</option>
                        <option value="overlay">Overlay (Bright contrast)</option>
                        <option value="screen">Screen (Metallic shimmer)</option>
                        <option value="difference">Chamber Difference</option>
                        <option value="luminosity">Glow/Luminosity</option>
                        <option value="color-burn">Color Burn</option>
                      </select>
                    </div>

                    {/* CANVAS USAGE HELPER MANUAL AS SPECIFIED */}
                    <div className="flex gap-2 p-3 bg-neutral-900/30 border border-[#231f1a]/50 rounded-lg text-gray-400/80">
                      <div className="text-[#d4af37]/80 shrink-0 mt-0.5">
                        <Info className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex flex-col gap-1 text-[9.5px] leading-relaxed tracking-wider font-light uppercase">
                        <div>• Scroll over canvas to zoom in/out</div>
                        <div>• Drag to reposition your photo</div>
                        <div>• Double-click to reset position</div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* SECTION 04: EXPORT */}
          <div className="bg-[#0c0b09] rounded-xl border border-[#231f1a] overflow-hidden shrink-0">
            <button 
              onClick={() => toggleSection('export')}
              className="w-full px-4 py-3 min-h-[50px] flex items-center justify-between bg-[#13110e] border-b border-[#231f1a] hover:bg-[#1b1915] transition-colors shrink-0"
            >
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-[#d4af37] border border-[#d4af37]/35 px-1.5 py-0.5 rounded">04</span>
                <span className="font-semibold text-xs tracking-wider uppercase text-amber-50">Export Options</span>
              </div>
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${activeSections.export ? '' : '-rotate-90'}`} />
            </button>

            <AnimatePresence initial={false}>
              {activeSections.export && (
                <motion.div 
                  initial={{ height: 0 }}
                  animate={{ height: "auto" }}
                  exit={{ height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-4 flex flex-col gap-3.5 bg-[#0a0907]">
                    
                    {/* OUTPUT FORMAT FORMAT AS SPECIFIED */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider">Output File Format</label>
                      <div className="flex bg-[#13110e] border border-[#231f1a] rounded p-0.5 text-xs">
                        {(['png', 'jpg', 'webp'] as OutputFormat[]).map((fmt) => (
                          <button
                            key={fmt}
                            type="button"
                            onClick={() => {
                              setAdjustments(prev => ({ ...prev, outputFormat: fmt }));
                            }}
                            className={`flex-1 py-1 text-center select-none font-semibold rounded uppercase transition-colors ${
                              adjustments.outputFormat === fmt 
                                ? 'bg-[#d4af37] text-black font-bold' 
                                : 'text-gray-400 hover:text-white'
                            }`}
                          >
                            {fmt}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* QUALITY SLIDER AS SPECIFIED */}
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="font-semibold text-gray-400 uppercase tracking-wider">Image Quality</span>
                        <span className="font-mono font-semibold text-[#d4af37] tracking-wider">
                          {adjustments.outputFormat === 'png' ? `Adaptive (${adjustments.quality}%)` : `${adjustments.quality}%`}
                        </span>
                      </div>
                      <input 
                        type="range"
                        min="10"
                        max="100"
                        value={adjustments.quality}
                        onChange={(e) => {
                          setAdjustments(prev => ({ ...prev, quality: Number(e.target.value) }));
                        }}
                        className="w-full accent-[#d4af37] bg-[#231f1a] h-1.5 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>

                    {/* OUTPUT RESOLUTION AND ESTIMATED SIZE METRIC PANELS */}
                    <div className="grid grid-cols-2 gap-2 mt-1">
                      <div className="p-2.5 bg-neutral-900/40 rounded border border-[#231f1a] text-center font-mono">
                        <div className="text-[8px] tracking-wider text-gray-500 uppercase">Save Resolution</div>
                        <div className="text-[12px] font-semibold text-amber-50 mt-1">
                          {widthVal} × {heightVal}
                        </div>
                      </div>
                      <div className="p-2.5 bg-neutral-900/40 rounded border border-[#231f1a] text-center font-mono">
                        <div className="text-[8px] tracking-wider text-gray-500 uppercase">Estimate Weight</div>
                        <div className="text-[12px] font-semibold text-[#d4af37] mt-1">
                          {estimateFileSize()}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* LOWER ACTION CONTROLS / FOOTER/ACTION BAR AS ORDERED */}
          <div className="mt-2 p-4 bg-[#0c0b09] rounded-xl border border-[#231f1a] flex flex-col gap-3 shrink-0" id="sidebar-foot-actionbar">
            {/* Highly clickable Export button */}
            <button
              onClick={handleDownload}
              disabled={!uploadedImage}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-gradient-to-r from-[#d4af37] to-[#b89742] text-black font-bold tracking-wider uppercase text-xs hover:brightness-110 active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100 transition-all shadow-[0_10px_20px_rgba(212,175,55,0.15)]"
              title={uploadedImage ? "Download layered composition to file" : "Upload an image to unlock export"}
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>Download Frame</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleResetAdjustments}
                className="py-2.5 px-3 rounded-md bg-[#13110e] text-xs font-semibold uppercase tracking-wider text-amber-100/70 border border-[#231f1a] hover:bg-[#1e1a14] active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
                title="Reset zoom & opacity configs to default"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={handleClearImage}
                disabled={!uploadedImage}
                className="py-2.5 px-3 rounded-md bg-red-950/20 text-xs font-semibold uppercase tracking-wider text-red-400 border border-red-900/40 hover:bg-red-950/40 disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-transparent active:scale-[0.98] disabled:active:scale-100 transition-all flex items-center justify-center gap-1.5"
                title="Clear uploaded photo and clean frame modifications"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: MAIN CANVAS PREVIEW STAGE (Vertically & horizontally centering live preview canvas) */}
        <section 
          id="frameit-canvas-preview-panel"
          className="flex-1 flex flex-col justify-center items-center min-h-[400px] md:min-h-[600px]"
        >
          <CanvasPreview
            uploadedImage={uploadedImage}
            selectedFrame={FRAMES.find(f => f.id === selectedFrameId) || FRAMES[0]}
            adjustments={adjustments}
            setAdjustments={setAdjustments}
            canvasRef={canvasRef}
          />
        </section>

      </main>

      {/* FOOTER BLOCK CREDITS */}
      <footer className="border-t border-[#13110e] py-6 px-4 bg-[#070706]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-gray-500 gap-4">
          <div>
            <span>© 2026 </span>
            <span className="text-[#d4af37]/80">FRAMEIT-Avijit</span>
            <span> • DIGITAL PORTRAIT LAB</span>
          </div>
          <div className="flex gap-4">
            <span className="hover:text-amber-100 transition-colors uppercase">FINE ART COMPILATIONS</span>
            <span>|</span>
            <span className="hover:text-amber-100 transition-colors uppercase">SECURE DIRECT PROCESS</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
