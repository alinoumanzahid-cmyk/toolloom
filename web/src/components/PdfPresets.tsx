'use client';

import { ImageToPdf } from './ImageToPdf';
import { PdfPageExtractor } from './PdfPageExtractor';

export const PdfPageDeleter = () => <PdfPageExtractor lockedMode="delete" />;
export const JpgToPdf = () => <ImageToPdf jpgOnly />;
