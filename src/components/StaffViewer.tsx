import React, { useEffect, useRef, useState } from 'react';
import { OpenSheetMusicDisplay, IOSMDOptions } from 'opensheetmusicdisplay';
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

interface StaffViewerProps {
  xml: string;
  currentBar?: number;
}

export interface StaffViewerRef {
  resetCursor: () => void;
  advanceCursor: () => void;
}

const StaffViewer = React.forwardRef<StaffViewerRef, StaffViewerProps>(({ xml, currentBar }, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const osmdRef = useRef<OpenSheetMusicDisplay | null>(null);
  const [zoom, setZoom] = useState(1);

  // Initialize zoom based on screen width
  useEffect(() => {
    if (window.innerWidth < 768) setZoom(0.6);
    else if (window.innerWidth < 1024) setZoom(0.8);
    else setZoom(1.0);
  }, []);

  React.useImperativeHandle(ref, () => ({
    resetCursor: () => {
      if (osmdRef.current?.cursor) {
        osmdRef.current.cursor.reset();
      }
    },
    advanceCursor: () => {
      if (osmdRef.current?.cursor) {
        osmdRef.current.cursor.next();
        
        // FIX: The "Tiny Dot" problem + Center Alignment Fix
        const cursorEl = osmdRef.current.cursor.cursorElement;
        if (cursorEl) {
          // Wider translucent "beam" to center over note heads
          cursorEl.style.height = '65px'; 
          cursorEl.style.width = '16px'; 
          cursorEl.style.marginLeft = '4px'; // Shift right to cover the middle of the note
          cursorEl.style.backgroundColor = '#F27D26';
          cursorEl.style.opacity = '0.4'; // Translucent so notes are visible through it
          cursorEl.style.zIndex = '10000';
          cursorEl.style.display = 'block';
          
          cursorEl.style.marginTop = '-30px'; 
          cursorEl.style.boxShadow = '0 0 15px rgba(242, 125, 38, 0.4)';
          cursorEl.style.borderRadius = '4px';
          cursorEl.style.transition = 'left 0.05s ease-out, top 0.1s ease-out';
        }
      }
    }
  }));

  useEffect(() => {
    if (containerRef.current) {
      const options: any = {
        autoResize: true,
        drawTitle: false,
        drawComposer: false,
        drawLyricist: false,
        drawPartNames: false,
        drawCredits: false,
        drawHarmony: true, // Display Chords like F, C7, etc.
        drawFingerings: true,
        drawingParameters: 'compact',
        renderSingleHorizontalStaffline: false,
        followCursor: true,
        cursorsTick: true,
        typingOptions: {
            cursorType: 0 // Standard cursor
        }
      };

      const osmd = new OpenSheetMusicDisplay(containerRef.current, options);
      osmdRef.current = osmd;
    }
  }, []);

  useEffect(() => {
    async function loadScore() {
      if (osmdRef.current && xml) {
        try {
          await osmdRef.current.load(xml);
          osmdRef.current.render();
          
          // Slight delay to ensure DOM is ready for cursor show
          setTimeout(() => {
            if (osmdRef.current?.cursor) {
                osmdRef.current.cursor.show();
                osmdRef.current.cursor.reset();
                const cursorEl = osmdRef.current.cursor.cursorElement;
                if (cursorEl) {
                  cursorEl.style.height = '70px';
                  cursorEl.style.width = '4px';
                  cursorEl.style.marginTop = '-30px';
                  cursorEl.style.backgroundColor = '#F27D26';
                  cursorEl.style.opacity = '0.8';
                  cursorEl.style.zIndex = '10000';
                  cursorEl.style.boxShadow = '0 0 12px rgba(242, 125, 38, 0.6)';
                }
            }
          }, 200);
        } catch (err) {
          console.error("OSMD Load Error:", err);
        }
      }
    }
    loadScore();
  }, [xml]);

  // Sync OSMS zoom and handle re-renders for re-flow
  useEffect(() => {
    if (osmdRef.current) {
      osmdRef.current.Zoom = zoom;
      osmdRef.current.render();
    }
  }, [zoom]);

  // Handle Container Resize (Sidebar toggle) for Re-flow
  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver(() => {
      if (osmdRef.current) {
        // Debounced or direct render to fill new width
        osmdRef.current.render();
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    if (containerRef.current) {
      const options: any = {
        autoResize: false, // We'll handle resize manually for better control
        drawTitle: false,
        drawComposer: false,
        drawLyricist: false,
        drawPartNames: false,
        drawCredits: false,
        drawHarmony: true, // Display Chords like F, C7, etc.
        drawFingerings: true,
        drawingParameters: 'compact',
        renderSingleHorizontalStaffline: false,
        followCursor: true,
        cursorsTick: true,
        typingOptions: {
            cursorType: 0 // Standard cursor
        }
      };

      const osmd = new OpenSheetMusicDisplay(containerRef.current, options);
      osmdRef.current = osmd;
    }
  }, []);

  useEffect(() => {
    async function loadScore() {
      if (osmdRef.current && xml) {
        try {
          await osmdRef.current.load(xml);
          osmdRef.current.Zoom = zoom;
          osmdRef.current.render();
          
          // Slight delay to ensure DOM is ready for cursor show
          setTimeout(() => {
            if (osmdRef.current?.cursor) {
                osmdRef.current.cursor.show();
                osmdRef.current.cursor.reset();
                const cursorEl = osmdRef.current.cursor.cursorElement;
                if (cursorEl) {
                  cursorEl.style.height = '70px';
                  cursorEl.style.width = '4px';
                  cursorEl.style.marginTop = '-30px';
                  cursorEl.style.backgroundColor = '#F27D26';
                  cursorEl.style.opacity = '0.8';
                  cursorEl.style.zIndex = '10000';
                  cursorEl.style.boxShadow = '0 0 12px rgba(242, 125, 38, 0.6)';
                }
            }
          }, 200);
        } catch (err) {
          console.error("OSMD Load Error:", err);
        }
      }
    }
    loadScore();
  }, [xml]);

  // Sync cursor with bar transitions (backup in case note-sync misses)
  useEffect(() => {
    if (osmdRef.current && osmdRef.current.cursor && currentBar === 1) {
       osmdRef.current.cursor.reset();
    }
  }, [currentBar]);

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.1, 2.0));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.1, 0.4));
  const handleResetZoom = () => setZoom(1.0);

  return (
    <div className="w-full h-full bg-white/60 p-1 md:p-2 rounded-sm border border-[#1A1A1A]/10 overflow-auto overflow-x-hidden custom-scrollbar relative">
      {/* Zoom Controls Overlay */}
      <div className="absolute top-2 right-2 flex flex-col gap-1 z-30 opacity-40 hover:opacity-100 transition-opacity">
        <button 
          onClick={handleZoomIn}
          className="p-1.5 bg-[#1A1A1A] text-white rounded-sm hover:bg-[#F27D26] transition-colors"
          title="Zoom In"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button 
          onClick={handleZoomOut}
          className="p-1.5 bg-[#1A1A1A] text-white rounded-sm hover:bg-[#F27D26] transition-colors"
          title="Zoom Out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button 
          onClick={handleResetZoom}
          className="p-1.5 bg-[#1A1A1A] text-white rounded-sm hover:bg-[#F27D26] transition-colors"
          title="Reset Zoom"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div 
        ref={containerRef} 
        className="osmd-container w-full" 
      />
      <style>{`
        .osmd-container canvas {
          width: 100% !important;
          height: auto !important;
        }
        /* UNIVERSAL FIX: Force the highlight bar to be visible and CENTERED */
        .osmd-container [id^="cursorImg"] {
           height: 65px !important;
           width: 16px !important;
           margin-top: -30px !important;
           margin-left: 4px !important;
           background-color: #F27D26 !important;
           opacity: 0.4 !important;
           box-shadow: 0 0 15px rgba(242, 125, 38, 0.4) !important;
           z-index: 10000 !important;
           display: block !important;
           border-radius: 4px !important;
        }
      `}</style>
    </div>
  );
});

StaffViewer.displayName = "StaffViewer";

export default StaffViewer;
