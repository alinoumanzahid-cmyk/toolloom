'use client';

import { ImageConverter, type ConverterPreset } from './ImageConverter';

const JPG = { types: ['image/jpeg'], label: 'JPG', accept: '.jpg,.jpeg,image/jpeg' };
const PNG = { types: ['image/png'], label: 'PNG', accept: '.png,image/png' };

const PRESETS: Record<string, ConverterPreset> = {
  'jpg-to-png': { label: 'JPG to PNG converter', targets: ['image/png'], from: JPG, zip: 'png-images.zip' },
  'png-to-jpg': { label: 'PNG to JPG converter', targets: ['image/jpeg'], from: PNG, zip: 'jpg-images.zip' },
  'webp-converter': { label: 'WebP converter', targets: ['image/webp', 'image/jpeg', 'image/png'], zip: 'converted-images.zip' },
};

export const JpgToPng = () => <ImageConverter preset={PRESETS['jpg-to-png']} />;
export const PngToJpg = () => <ImageConverter preset={PRESETS['png-to-jpg']} />;
export const WebpConverter = () => <ImageConverter preset={PRESETS['webp-converter']} />;
