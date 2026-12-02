import { useEffect, useRef, useState } from 'react';
import { Check, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';

interface PhotoCropModalProps {
  sourceImageUrl: string | null;
  onApply: (croppedDataUrl: string) => void;
  onClose: () => void;
}

const PREVIEW_SIZE = 240;
const EXPORT_SIZE = 320;

export function PhotoCropModal({
  sourceImageUrl,
  onApply,
  onClose,
}: PhotoCropModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [zoom, setZoom] = useState(1.1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const dragStateRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  useEffect(() => {
    if (!sourceImageUrl) return;
    setImageLoaded(false);
    setZoom(1.1);
    setOffsetX(0);
    setOffsetY(0);

    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      setImageLoaded(true);
    };
    img.src = sourceImageUrl;
  }, [sourceImageUrl]);

  useEffect(() => {
    if (!imageLoaded || !imgRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = imgRef.current;
    ctx.clearRect(0, 0, PREVIEW_SIZE, PREVIEW_SIZE);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(0, 0, PREVIEW_SIZE, PREVIEW_SIZE);

    const baseScale = Math.max(PREVIEW_SIZE / img.width, PREVIEW_SIZE / img.height);
    const drawW = img.width * baseScale * zoom;
    const drawH = img.height * baseScale * zoom;
    const drawX = (PREVIEW_SIZE - drawW) / 2 + offsetX;
    const drawY = (PREVIEW_SIZE - drawH) / 2 + offsetY;

    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  }, [imageLoaded, zoom, offsetX, offsetY]);

  if (!sourceImageUrl) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offsetX,
      origY: offsetY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragStateRef.current.active) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const dy = e.clientY - dragStateRef.current.startY;
    setOffsetX(Math.max(-160, Math.min(160, dragStateRef.current.origX + dx)));
    setOffsetY(Math.max(-160, Math.min(160, dragStateRef.current.origY + dy)));
  };

  const handlePointerUp = () => {
    dragStateRef.current.active = false;
  };

  const handleApplyCrop = () => {
    const img = imgRef.current;
    if (!img) return;

    const outCanvas = document.createElement('canvas');
    outCanvas.width = EXPORT_SIZE;
    outCanvas.height = EXPORT_SIZE;
    const ctx = outCanvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, EXPORT_SIZE, EXPORT_SIZE);

    const ratio = EXPORT_SIZE / PREVIEW_SIZE;
    const baseScale = Math.max(PREVIEW_SIZE / img.width, PREVIEW_SIZE / img.height);
    const drawW = img.width * baseScale * zoom * ratio;
    const drawH = img.height * baseScale * zoom * ratio;
    const drawX = (EXPORT_SIZE - drawW) / 2 + offsetX * ratio;
    const drawY = (EXPORT_SIZE - drawH) / 2 + offsetY * ratio;

    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    const dataUrl = outCanvas.toDataURL('image/jpeg', 0.86);
    onApply(dataUrl);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-modal-title"
    >
      <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-xl p-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div>
            <h2 id="crop-modal-title" className="font-display text-base font-semibold text-[#102A43]">
              Crop Profile Photograph
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Drag the image to reposition and adjust zoom for a clean resume portrait.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo cropper"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 flex flex-col items-center">
          <div className="relative overflow-hidden rounded-lg border-2 border-[#102A43] shadow-sm">
            <canvas
              ref={canvasRef}
              width={PREVIEW_SIZE}
              height={PREVIEW_SIZE}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="block cursor-grab active:cursor-grabbing touch-none"
              aria-label="Interactive photo crop canvas"
            />
          </div>

          <div className="w-full mt-5 space-y-3">
            <div className="flex items-center gap-3">
              <ZoomOut className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
              <label htmlFor="crop-zoom-range" className="sr-only">
                Zoom level
              </label>
              <input
                id="crop-zoom-range"
                type="range"
                min={1}
                max={2.6}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="w-full accent-[#2563EB]"
              />
              <ZoomIn className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
              <span className="text-xs font-mono-tech text-[#64748B] w-11 text-right">
                {Math.round(zoom * 100)}%
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="crop-offset-x" className="block text-xs text-[#64748B] mb-1">
                  Horizontal Offset
                </label>
                <input
                  id="crop-offset-x"
                  type="range"
                  min={-120}
                  max={120}
                  step={2}
                  value={offsetX}
                  onChange={(e) => setOffsetX(parseInt(e.target.value, 10))}
                  className="w-full accent-[#2563EB]"
                />
              </div>
              <div>
                <label htmlFor="crop-offset-y" className="block text-xs text-[#64748B] mb-1">
                  Vertical Offset
                </label>
                <input
                  id="crop-offset-y"
                  type="range"
                  min={-120}
                  max={120}
                  step={2}
                  value={offsetY}
                  onChange={(e) => setOffsetY(parseInt(e.target.value, 10))}
                  className="w-full accent-[#2563EB]"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={() => {
              setZoom(1.1);
              setOffsetX(0);
              setOffsetY(0);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#64748B] hover:text-[#102A43] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Crop
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-[#1E293B] hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApplyCrop}
              disabled={!imageLoaded}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              Save Photo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
