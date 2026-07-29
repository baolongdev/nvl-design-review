'use client';

import { pdfjs, Document, Page } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PdfPageRendererProps {
   file: string;
   pageNumber: number;
   width: number;
   renderHeight: number;
   onDocumentLoad?: (info: { numPages: number }) => void;
   onPageLoad?: (page: { width: number; height: number }) => void;
   loading?: React.ReactNode;
   error?: React.ReactNode;
}

export default function PdfPageRenderer({
   file,
   pageNumber,
   width,
   renderHeight,
   onDocumentLoad,
   onPageLoad,
   loading,
   error,
}: PdfPageRendererProps) {
   return (
      <Document file={file} onLoadSuccess={onDocumentLoad} loading={loading} error={error}>
         <Page
            pageNumber={pageNumber}
            width={width}
            renderAnnotationLayer={false}
            renderTextLayer={false}
            onLoadSuccess={onPageLoad}
            loading={
               <div className="flex items-center justify-center" style={{ height: renderHeight }}>
                  <span className="text-sm text-muted-foreground">Đang render trang…</span>
               </div>
            }
         />
      </Document>
   );
}
