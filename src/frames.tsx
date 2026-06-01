import React from 'react';
import { FrameDefinition } from './types';

// Helper to create a premium golden gradient for canvas drawing
function getGoldGradient(ctx: CanvasRenderingContext2D, width: number, height: number): CanvasGradient {
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#8a6f27');
  grad.addColorStop(0.25, '#d4af37');
  grad.addColorStop(0.5, '#fbf5b7');
  grad.addColorStop(0.75, '#b89742');
  grad.addColorStop(1, '#8a6f27');
  return grad;
}

// Helper to create a subtle golden shadow/glow
function applyGoldGlow(ctx: CanvasRenderingContext2D, opacity: number) {
  ctx.shadowColor = `rgba(212, 175, 55, ${0.3 * (opacity / 100)})`;
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 2;
}

function clearShadow(ctx: CanvasRenderingContext2D) {
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
}

export const FRAMES: FrameDefinition[] = [
  {
    id: 'gold-classic',
    name: 'Royal Gold',
    description: 'Double gilded luxury borders with mitered corner brackets.',
    renderThumbnailSvg: () => (
      <svg viewBox="0 0 100 100" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="100" height="100" fill="#12110f" />
        {/* Outer Frame */}
        <rect x="8" y="8" width="84" height="84" stroke="#d4af37" strokeWidth="4" rx="2" />
        {/* Inner Frame */}
        <rect x="15" y="15" width="70" height="70" stroke="#d4af37" strokeWidth="1.5" />
        {/* Corner florets */}
        <line x1="5" y1="15" x2="15" y2="5" stroke="#b89742" strokeWidth="2" />
        <line x1="95" y1="15" x2="85" y2="5" stroke="#b89742" strokeWidth="2" />
        <line x1="5" y1="85" x2="15" y2="95" stroke="#b89742" strokeWidth="2" />
        <line x1="95" y1="85" x2="85" y2="95" stroke="#b89742" strokeWidth="2" />
      </svg>
    ),
    draw: (ctx, width, height, opacity) => {
      const op = opacity / 100;
      ctx.save();
      ctx.globalAlpha = op;

      const gold = getGoldGradient(ctx, width, height);
      
      // Compute margins relative to dimensions
      const marginOuter = Math.min(width, height) * 0.04;
      const marginInner = Math.min(width, height) * 0.075;
      const strokeOuter = Math.min(width, height) * 0.025;
      const strokeInner = Math.min(width, height) * 0.008;

      // Draw outer bold gold rectangle
      applyGoldGlow(ctx, opacity);
      ctx.strokeStyle = gold;
      ctx.lineWidth = strokeOuter;
      ctx.strokeRect(marginOuter, marginOuter, width - 2 * marginOuter, height - 2 * marginOuter);
      clearShadow(ctx);

      // Draw inner thin gold lines
      ctx.strokeStyle = gold;
      ctx.lineWidth = strokeInner;
      ctx.strokeRect(marginInner, marginInner, width - 2 * marginInner, height - 2 * marginInner);

      // Corner joinery / Miters
      ctx.beginPath();
      // TL
      ctx.moveTo(marginOuter - strokeOuter/2, marginInner);
      ctx.lineTo(marginInner, marginOuter - strokeOuter/2);
      // TR
      ctx.moveTo(width - marginOuter + strokeOuter/2, marginInner);
      ctx.lineTo(width - marginInner, marginOuter - strokeOuter/2);
      // BL
      ctx.moveTo(marginOuter - strokeOuter/2, height - marginInner);
      ctx.lineTo(marginInner, height - marginOuter + strokeOuter/2);
      // BR
      ctx.moveTo(width - marginOuter + strokeOuter/2, height - marginInner);
      ctx.lineTo(width - marginInner, height - marginOuter + strokeOuter/2);
      ctx.strokeStyle = '#b89742';
      ctx.lineWidth = strokeInner * 1.5;
      ctx.stroke();

      ctx.restore();
    }
  },
  {
    id: 'gold-geometric',
    name: 'Art Deco Geometric',
    description: 'Decadent 1920s gold-leaf design with stepped corners and diamonds.',
    renderThumbnailSvg: () => (
      <svg viewBox="0 0 100 100" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="100" height="100" fill="#12110f" />
        {/* Main nested lines */}
        <rect x="10" y="10" width="80" height="80" stroke="#d4af37" strokeWidth="2.5" />
        <rect x="14" y="14" width="72" height="72" stroke="#8a6f27" strokeWidth="1" />
        {/* Corners diamond and stepped */}
        <path d="M 12 6 L 6 12 L 12 18 L 18 12 Z" fill="#d4af37" />
        <path d="M 88 6 L 82 12 L 88 18 L 94 12 Z" fill="#d4af37" />
        <path d="M 12 94 L 6 88 L 12 82 L 18 88 Z" fill="#d4af37" />
        <path d="M 88 94 L 82 88 L 88 82 L 94 88 Z" fill="#d4af37" />
        {/* Intersecting thin lines */}
        <line x1="12" y1="20" x2="12" y2="80" stroke="#d4af37" strokeWidth="0.8" />
        <line x1="88" y1="20" x2="88" y2="80" stroke="#d4af37" strokeWidth="0.8" />
        <line x1="20" y1="12" x2="80" y2="12" stroke="#d4af37" strokeWidth="0.8" />
        <line x1="20" y1="88" x2="80" y2="88" stroke="#d4af37" strokeWidth="0.8" />
      </svg>
    ),
    draw: (ctx, width, height, opacity) => {
      const op = opacity / 100;
      ctx.save();
      ctx.globalAlpha = op;

      const gold = getGoldGradient(ctx, width, height);
      const strokeSize = Math.min(width, height) * 0.008;
      const sizeOffset = Math.min(width, height) * 0.06;
      const sizeOffsetOuter = Math.min(width, height) * 0.04;

      // Draw primary border
      ctx.strokeStyle = gold;
      ctx.lineWidth = strokeSize * 2;
      ctx.strokeRect(sizeOffset, sizeOffset, width - 2 * sizeOffset, height - 2 * sizeOffset);

      // Draw secondary concentric border
      ctx.strokeStyle = '#b89742';
      ctx.lineWidth = strokeSize;
      ctx.strokeRect(sizeOffset + strokeSize * 3, sizeOffset + strokeSize * 3, width - 2 * (sizeOffset + strokeSize * 3), height - 2 * (sizeOffset + strokeSize * 3));

      // Draw intersecting running rods (Deco look)
      ctx.strokeStyle = gold;
      ctx.lineWidth = strokeSize * 0.8;
      // Horizontals
      ctx.beginPath();
      ctx.moveTo(sizeOffsetOuter, sizeOffsetOuter);
      ctx.lineTo(width - sizeOffsetOuter, sizeOffsetOuter);
      ctx.moveTo(sizeOffsetOuter, height - sizeOffsetOuter);
      ctx.lineTo(width - sizeOffsetOuter, height - sizeOffsetOuter);
      // Verticals
      ctx.moveTo(sizeOffsetOuter, sizeOffsetOuter);
      ctx.lineTo(sizeOffsetOuter, height - sizeOffsetOuter);
      ctx.moveTo(width - sizeOffsetOuter, sizeOffsetOuter);
      ctx.lineTo(width - sizeOffsetOuter, height - sizeOffsetOuter);
      ctx.stroke();

      // Corner stepped diamonds (Decorations)
      const diamondRadius = Math.min(width, height) * 0.025;
      const drawDiamond = (cx: number, cy: number) => {
        ctx.beginPath();
        ctx.moveTo(cx, cy - diamondRadius);
        ctx.lineTo(cx + diamondRadius, cy);
        ctx.lineTo(cx, cy + diamondRadius);
        ctx.lineTo(cx - diamondRadius, cy);
        ctx.closePath();
        ctx.fillStyle = gold;
        ctx.fill();
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1;
        ctx.stroke();
      };

      drawDiamond(sizeOffsetOuter, sizeOffsetOuter);
      drawDiamond(width - sizeOffsetOuter, sizeOffsetOuter);
      drawDiamond(sizeOffsetOuter, height - sizeOffsetOuter);
      drawDiamond(width - sizeOffsetOuter, height - sizeOffsetOuter);

      ctx.restore();
    }
  },
  {
    id: 'gold-baroque',
    name: 'Vintage Baroque',
    description: 'Floral inspired double golden filigrees with ornate corner laurels.',
    renderThumbnailSvg: () => (
      <svg viewBox="0 0 100 100" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="100" height="100" fill="#12110f" />
        <rect x="10" y="10" width="80" height="80" stroke="#d4af37" strokeWidth="2" rx="4" />
        {/* Ornate corners */}
        <path d="M 5 22 C 10 18, 18 10, 22 5 C 18 12, 12 18, 5 22 Z" fill="#d4af37" opacity="0.8" />
        <path d="M 95 22 C 90 18, 82 10, 78 5 C 82 12, 88 18, 95 22 Z" fill="#d4af37" opacity="0.8" />
        <path d="M 5 78 C 10 82, 18 90, 22 95 C 18 88, 12 82, 5 78 Z" fill="#d4af37" opacity="0.8" />
        <path d="M 95 78 C 90 82, 82 90, 78 95 C 82 88, 88 82, 95 78 Z" fill="#d4af37" opacity="0.8" />
        {/* Inside border dot sequence */}
        <rect x="15" y="15" width="70" height="70" stroke="#b89742" strokeWidth="0.7" strokeDasharray="3,3" />
      </svg>
    ),
    draw: (ctx, width, height, opacity) => {
      const op = opacity / 100;
      ctx.save();
      ctx.globalAlpha = op;

      const gold = getGoldGradient(ctx, width, height);
      const frameDist = Math.min(width, height) * 0.05;

      // Draw primary rounded frame
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.min(width, height) * 0.012;
      ctx.strokeRect(frameDist, frameDist, width - 2 * frameDist, height - 2 * frameDist);

      // Draw elegant dotted inner border
      const innerDist = frameDist + Math.min(width, height) * 0.025;
      ctx.strokeStyle = '#b89742';
      ctx.lineWidth = Math.min(width, height) * 0.003;
      ctx.setLineDash([6, 6]);
      ctx.strokeRect(innerDist, innerDist, width - 2 * innerDist, height - 2 * innerDist);
      ctx.setLineDash([]); // clear dash

      // Custom curves matching 'laurel/baroque' flourishes in 4 corners
      const leafScale = Math.min(width, height) * 0.12;

      const drawFlourish = (tx: number, ty: number, rotateRad: number) => {
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(rotateRad);
        
        ctx.fillStyle = gold;
        ctx.beginPath();
        // Drawing beautiful custom leaf paths
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-leafScale*0.2, leafScale*0.5, -leafScale*0.5, leafScale*0.8, -leafScale*0.6, leafScale);
        ctx.bezierCurveTo(-leafScale*0.3, leafScale*0.85, -leafScale*0.1, leafScale*0.6, 0, leafScale*0.3);
        ctx.bezierCurveTo(leafScale*0.1, leafScale*0.6, leafScale*0.3, leafScale*0.85, leafScale*0.6, leafScale);
        ctx.bezierCurveTo(leafScale*0.5, leafScale*0.8, leafScale*0.2, leafScale*0.5, 0, 0);
        
        // Secondary leaf
        ctx.moveTo(0, leafScale * 0.2);
        ctx.bezierCurveTo(-leafScale*0.4, leafScale*0.5, -leafScale*0.6, leafScale*0.6, -leafScale*0.7, leafScale*0.7);
        ctx.bezierCurveTo(-leafScale*0.4, leafScale*0.65, -leafScale*0.2, leafScale*0.5, 0, leafScale*0.4);

        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };

      // TL
      drawFlourish(frameDist, frameDist, -Math.PI / 4);
      // TR
      drawFlourish(width - frameDist, frameDist, Math.PI / 4);
      // BL
      drawFlourish(frameDist, height - frameDist, -3 * Math.PI / 4);
      // BR
      drawFlourish(width - frameDist, height - frameDist, 3 * Math.PI / 4);

      ctx.restore();
    }
  },
  {
    id: 'museum-gilded',
    name: 'Museum Gilded',
    description: 'A heavy, rich, classical beveled frame with shadows & deep gold carving.',
    renderThumbnailSvg: () => (
      <svg viewBox="0 0 100 100" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="100" height="100" fill="#12110f" />
        {/* Layered steps of gold */}
        <rect x="4" y="4" width="92" height="92" stroke="#8a6f27" strokeWidth="8" />
        <rect x="8" y="8" width="84" height="84" stroke="#d4af37" strokeWidth="2" />
        <rect x="11" y="11" width="78" height="78" stroke="#fbf5b7" strokeWidth="2" />
        <rect x="15" y="15" width="70" height="70" stroke="#b89742" strokeWidth="3" />
        <rect x="17" y="17" width="66" height="66" stroke="#1c1917" strokeWidth="1" />
      </svg>
    ),
    draw: (ctx, width, height, opacity) => {
      const op = opacity / 100;
      ctx.save();
      ctx.globalAlpha = op;

      const size = Math.min(width, height);
      const thickness = size * 0.07; // Heavy frame border
      
      // Draw massive background plate for beveled feel (punched with a hole in the center to keep it transparent)
      ctx.fillStyle = '#65511b';
      ctx.beginPath();
      ctx.rect(0, 0, width, height);
      ctx.rect(thickness, thickness, width - 2 * thickness, height - 2 * thickness);
      ctx.closePath();
      ctx.fill('evenodd');

      // Frame wood core structure (punched with a hole in the center to keep it transparent)
      ctx.fillStyle = '#a6822c';
      ctx.beginPath();
      ctx.rect(thickness * 0.2, thickness * 0.2, width - thickness * 0.4, height - thickness * 0.4);
      ctx.rect(thickness, thickness, width - 2 * thickness, height - 2 * thickness);
      ctx.closePath();
      ctx.fill('evenodd');

      // Dynamic golden linear gradients for top/bottom highlights
      const topGrad = ctx.createLinearGradient(0, 0, 0, thickness);
      topGrad.addColorStop(0, '#fdf6c7');
      topGrad.addColorStop(0.5, '#d4af37');
      topGrad.addColorStop(1, '#8a6f27');

      const bottomGrad = ctx.createLinearGradient(0, height - thickness, 0, height);
      bottomGrad.addColorStop(0, '#4b3c10');
      bottomGrad.addColorStop(0.5, '#8a6f27');
      bottomGrad.addColorStop(1, '#b59331');

      // Top edge bevel
      ctx.fillStyle = topGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(width, 0);
      ctx.lineTo(width - thickness, thickness);
      ctx.lineTo(thickness, thickness);
      ctx.closePath();
      ctx.fill();

      // Bottom edge bevel
      ctx.fillStyle = bottomGrad;
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.lineTo(width, height);
      ctx.lineTo(width - thickness, height - thickness);
      ctx.lineTo(thickness, height - thickness);
      ctx.closePath();
      ctx.fill();

      // Left edge bevel (blended)
      const leftGrad = ctx.createLinearGradient(0, 0, thickness, 0);
      leftGrad.addColorStop(0, '#856a23');
      leftGrad.addColorStop(1, '#b39031');
      ctx.fillStyle = leftGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(thickness, thickness);
      ctx.lineTo(thickness, height - thickness);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();

      // Right edge bevel
      const rightGrad = ctx.createLinearGradient(width - thickness, 0, width, 0);
      rightGrad.addColorStop(0, '#534211');
      rightGrad.addColorStop(1, '#a68128');
      ctx.fillStyle = rightGrad;
      ctx.beginPath();
      ctx.moveTo(width, 0);
      ctx.lineTo(width - thickness, thickness);
      ctx.lineTo(width - thickness, height - thickness);
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      // Inner ornate piping (gilded detail)
      ctx.strokeStyle = '#fffbf0';
      ctx.lineWidth = size * 0.005;
      ctx.strokeRect(thickness, thickness, width - 2 * thickness, height - 2 * thickness);

      ctx.strokeStyle = '#2d2407';
      ctx.lineWidth = size * 0.006;
      ctx.strokeRect(thickness * 1.15, thickness * 1.15, width - 2 * (thickness * 1.15), height - 2 * (thickness * 1.15));

      // Internal tiny shadow overlay on core image
      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = 15;
      ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      ctx.lineWidth = size * 0.01;
      ctx.strokeRect(thickness * 1.25, thickness * 1.25, width - 2 * (thickness * 1.25), height - 2 * (thickness * 1.25));

      ctx.restore();
    }
  },
  {
    id: 'matte-wood',
    name: 'Minimalist Passe-Partout',
    description: 'Thick gallery-style warm off-white border with an inner gold highlight trim.',
    renderThumbnailSvg: () => (
      <svg viewBox="0 0 100 100" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="100" height="100" fill="#12110f" />
        {/* Core outer passe-partout in ivory */}
        <rect x="4" y="4" width="92" height="92" fill="#faf6ef" stroke="#c0b9a8" strokeWidth="2" />
        {/* Inner gold beveled margin */}
        <rect x="22" y="22" width="56" height="56" stroke="#d4af37" strokeWidth="1.5" />
        <rect x="23.5" y="23.5" width="53" height="53" stroke="#221e1a" strokeWidth="0.5" />
      </svg>
    ),
    draw: (ctx, width, height, opacity) => {
      const op = opacity / 100;
      ctx.save();
      ctx.globalAlpha = op;

      const size = Math.min(width, height);
      const matteOuterWidth = size * 0.16; // Elegant thick museum mounting
      const goldTrimOffset = size * 0.015; 

      // Draw the beautiful warm ivory board with a cutout hole for the photo
      ctx.fillStyle = '#fbf9f4';
      ctx.beginPath();
      ctx.rect(0, 0, width, height);
      ctx.rect(matteOuterWidth, matteOuterWidth, width - 2 * matteOuterWidth, height - 2 * matteOuterWidth);
      ctx.closePath();
      ctx.fill('evenodd');

      // Fine grid texture or ivory shadow bevel
      ctx.strokeStyle = '#e3ded3';
      ctx.lineWidth = size * 0.005;
      ctx.strokeRect(1, 1, width - 2, height - 2);

      // Inner elegant metal golden trim
      ctx.strokeStyle = getGoldGradient(ctx, width, height);
      ctx.lineWidth = size * 0.006;
      ctx.strokeRect(matteOuterWidth - goldTrimOffset, matteOuterWidth - goldTrimOffset, width - 2*(matteOuterWidth - goldTrimOffset), height - 2*(matteOuterWidth - goldTrimOffset));

      // Draw shadow lines right around the photo aperture to create Depth
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.lineWidth = size * 0.004;
      ctx.strokeRect(matteOuterWidth, matteOuterWidth, width - 2*matteOuterWidth, height - 2*matteOuterWidth);

      // Outer wood outline frame (warm premium walnut vibe)
      ctx.strokeStyle = '#1d1510';
      ctx.lineWidth = size * 0.015;
      ctx.strokeRect(size * 0.0075, size * 0.0075, width - size * 0.015, height - size * 0.015);

      ctx.restore();
    }
  },
  {
    id: 'cyberpunk',
    name: 'Modern Tech Grid',
    description: 'Precision wireframe lines, crosshairs, and glowing cyber golden terminals.',
    renderThumbnailSvg: () => (
      <svg viewBox="0 0 100 100" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="100" height="100" fill="#080808" />
        {/* Tech styled corners */}
        <rect x="8" y="8" width="84" height="84" stroke="#d4af37" strokeWidth="1" strokeDasharray="14,10" />
        <path d="M 6 12 L 12 12 L 12 6" stroke="#d4af37" strokeWidth="2.5" />
        <path d="M 94 12 L 88 12 L 88 6" stroke="#d4af37" strokeWidth="2.5" />
        <path d="M 6 88 L 12 88 L 12 94" stroke="#d4af37" strokeWidth="2.5" />
        <path d="M 94 88 L 88 88 L 88 94" stroke="#d4af37" strokeWidth="2.5" />
        {/* Tiny crosshair at center edges */}
        <line x1="50" y1="5" x2="50" y2="12" stroke="#d4af37" strokeWidth="1" />
        <line x1="45" y1="8" x2="55" y2="8" stroke="#d4af37" strokeWidth="0.5" />
        <line x1="50" y1="88" x2="50" y2="95" stroke="#d4af37" strokeWidth="1" />
        <line x1="45" y1="92" x2="55" y2="92" stroke="#d4af37" strokeWidth="0.5" />
      </svg>
    ),
    draw: (ctx, width, height, opacity) => {
      const op = opacity / 100;
      ctx.save();
      ctx.globalAlpha = op;

      const size = Math.min(width, height);
      const lineWeight = size * 0.002;
      const dist = size * 0.06;

      // Glow effect for cyberpunk gold
      ctx.shadowColor = 'rgba(212,175,55,0.7)';
      ctx.shadowBlur = size * 0.015;

      // Outer wireframe border (stippled/dashed)
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = lineWeight;
      ctx.setLineDash([size * 0.05, size * 0.03]);
      ctx.strokeRect(dist, dist, width - 2 * dist, height - 2 * dist);
      ctx.setLineDash([]); // Reset dash

      // Tech bracket corners (thick)
      ctx.lineWidth = lineWeight + size * 0.01;
      const brLen = size * 0.08;

      // Top Left Bracket
      ctx.beginPath();
      ctx.moveTo(dist - lineWeight * 3, dist + brLen);
      ctx.lineTo(dist - lineWeight * 3, dist - lineWeight * 3);
      ctx.lineTo(dist + brLen, dist - lineWeight * 3);
      ctx.stroke();

      // Top Right Bracket
      ctx.beginPath();
      ctx.moveTo(width - dist + lineWeight * 3, dist + brLen);
      ctx.lineTo(width - dist + lineWeight * 3, dist - lineWeight * 3);
      ctx.lineTo(width - dist - brLen, dist - lineWeight * 3);
      ctx.stroke();

      // Bottom Left Bracket
      ctx.beginPath();
      ctx.moveTo(dist - lineWeight * 3, height - dist - brLen);
      ctx.lineTo(dist - lineWeight * 3, height - dist + lineWeight * 3);
      ctx.lineTo(dist + brLen, height - dist + lineWeight * 3);
      ctx.stroke();

      // Bottom Right Bracket
      ctx.beginPath();
      ctx.moveTo(width - dist + lineWeight * 3, height - dist - brLen);
      ctx.lineTo(width - dist + lineWeight * 3, height - dist + lineWeight * 3);
      ctx.lineTo(width - dist - brLen, height - dist + lineWeight * 3);
      ctx.stroke();

      // Crosshairs along the sides
      ctx.lineWidth = lineWeight;
      ctx.shadowBlur = 4;

      // Top cross
      ctx.beginPath();
      ctx.moveTo(width / 2, dist * 0.3);
      ctx.lineTo(width / 2, dist * 0.8);
      ctx.moveTo(width / 2 - dist * 0.3, dist * 0.55);
      ctx.lineTo(width / 2 + dist * 0.3, dist * 0.55);
      ctx.stroke();

      // Bottom cross
      ctx.beginPath();
      ctx.moveTo(width / 2, height - dist * 0.3);
      ctx.lineTo(width / 2, height - dist * 0.8);
      ctx.moveTo(width / 2 - dist * 0.3, height - dist * 0.55);
      ctx.lineTo(width / 2 + dist * 0.3, height - dist * 0.55);
      ctx.stroke();

      // Left cross
      ctx.beginPath();
      ctx.moveTo(dist * 0.3, height / 2);
      ctx.lineTo(dist * 0.8, height / 2);
      ctx.moveTo(dist * 0.55, height / 2 - dist * 0.3);
      ctx.lineTo(dist * 0.55, height / 2 + dist * 0.3);
      ctx.stroke();

      // Right cross
      ctx.beginPath();
      ctx.moveTo(width - dist * 0.3, height / 2);
      ctx.lineTo(width - dist * 0.8, height / 2);
      ctx.moveTo(width - dist * 0.55, height / 2 - dist * 0.3);
      ctx.lineTo(width - dist * 0.55, height / 2 + dist * 0.3);
      ctx.stroke();

      ctx.restore();
    }
  },
  {
    id: 'polaroid',
    name: 'Vintage Polaroid',
    description: 'Nostalgic thick bottom border mockup representing physical film photography.',
    renderThumbnailSvg: () => (
      <svg viewBox="0 0 100 100" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="100" height="100" fill="#12110f" />
        {/* Thick borders with heavy bottom */}
        <path d="M 5 5 L 95 5 L 95 95 L 5 95 Z" fill="#fafbf9" />
        <rect x="12" y="12" width="76" height="58" fill="#1c1917" />
        {/* Subtle physical separator */}
        <line x1="12" y1="70" x2="88" y2="70" stroke="#f0e6db" strokeWidth="1" />
        <line x1="35" y1="82" x2="65" y2="82" stroke="#d5c8bb" strokeWidth="2" strokeDasharray="3,3" />
      </svg>
    ),
    draw: (ctx, width, height, opacity) => {
      const op = opacity / 100;
      ctx.save();
      ctx.globalAlpha = op;

      const size = Math.min(width, height);
      const topBorder = size * 0.08;
      const sideBorder = size * 0.08;
      const bottomBorder = size * 0.22; // Signature physical bottom board

      // Use crisp path to draw polaroid card and leave image frame empty?
      // Since canvas overlays draw ON TOP of the photo, if this frame opacity is 100%, 
      // we need to fill ONLY the borders and leave the inner area transparent.
      // We can easily do this by drawing a composite outer-donut path!
      
      ctx.fillStyle = '#faf7f2'; // Beautiful creamy physical cardboard color

      ctx.beginPath();
      // Outer rectangle (clockwise)
      ctx.moveTo(0, 0);
      ctx.lineTo(width, 0);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();

      // Inner cutout (counter-clockwise to punch hole)
      ctx.moveTo(sideBorder, topBorder);
      ctx.lineTo(sideBorder, height - bottomBorder);
      ctx.lineTo(width - sideBorder, height - bottomBorder);
      ctx.lineTo(width - sideBorder, topBorder);
      ctx.closePath();

      ctx.fill('evenodd');

      // Add soft physical indentation/shadow on bottom card margin
      ctx.strokeStyle = '#e6dfd5';
      ctx.lineWidth = size * 0.005;
      ctx.beginPath();
      ctx.moveTo(sideBorder, height - bottomBorder);
      ctx.lineTo(width - sideBorder, height - bottomBorder);
      ctx.stroke();

      // Add delicate grey pencil border all around polaroid page
      ctx.strokeStyle = 'rgba(0,0,0,0.06)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, width - 2, height - 2);

      ctx.restore();
    }
  },
  {
    id: 'minimal-line',
    name: 'Minimal Fine Line',
    description: 'Thin golden double-hairline frame details for lightweight modernism.',
    renderThumbnailSvg: () => (
      <svg viewBox="0 0 100 100" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="100" height="100" fill="#0c0a09" />
        <rect x="12" y="12" width="76" height="76" stroke="#d4af37" strokeWidth="1" />
        <rect x="16" y="16" width="68" height="68" stroke="#d4af37" strokeWidth="0.5" opacity="0.6" />
      </svg>
    ),
    draw: (ctx, width, height, opacity) => {
      const op = opacity / 100;
      ctx.save();
      ctx.globalAlpha = op;

      const size = Math.min(width, height);
      const outOffset = size * 0.06;
      const inOffset = size * 0.082;
      
      const gold = getGoldGradient(ctx, width, height);

      // Simple, beautiful dual golden hair lines
      ctx.strokeStyle = gold;
      ctx.lineWidth = Math.max(1, size * 0.003);
      ctx.strokeRect(outOffset, outOffset, width - 2 * outOffset, height - 2 * outOffset);

      ctx.strokeStyle = 'rgba(184, 151, 66, 0.6)';
      ctx.lineWidth = Math.max(1, size * 0.001);
      ctx.strokeRect(inOffset, inOffset, width - 2 * inOffset, height - 2 * inOffset);

      ctx.restore();
    }
  }
];
