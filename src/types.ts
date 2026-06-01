/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export type OutputFormat = 'png' | 'jpg' | 'webp';

export interface FrameAdjustments {
  zoom: number;          // scale multiplier, e.g. 1.0 to 3.0 (representing 100% to 300%)
  opacity: number;       // frame opacity, 0 to 100
  blendMode: GlobalCompositeOperation; // Canvas globalCompositeOperation for frame overlay
  panX: number;          // User X offset of photo
  panY: number;          // User Y offset of photo
  outputFormat: OutputFormat;
  quality: number;       // 1 to 100
  aspectRatio: '1:1' | '4:5' | '16:9' | '3:4';
}

export interface FrameDefinition {
  id: string;
  name: string;
  description: string;
  // A function that draws this frame pattern on a 2D canvas context.
  // We pass context, width, height, and overall opacity.
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number, opacity: number) => void;
  // A React-renderable SVG representation or JSX for thumbnail purposes.
  renderThumbnailSvg: () => React.ReactNode;
}
