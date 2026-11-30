import { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { ZoomIn, ZoomOut, RotateCcw, Maximize2, X } from 'lucide-react';

interface MermaidDiagramProps {
  code: string;
}

let diagramIdCounter = 0;

export function MermaidDiagram({ code }: MermaidDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgHtml, setSvgHtml] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [isLightboxOpen, setIsLightboxOpen] = useState<boolean>(false);
  const [lightboxZoom, setLightboxZoom] = useState<number>(1.2);

  useEffect(() => {
    let isMounted = true;
    const isDark = document.documentElement.classList.contains('dark');

    try {
      mermaid.initialize({
        startOnLoad: false,
        theme: isDark ? 'dark' : 'neutral',
        themeVariables: {
          fontFamily: 'Atkinson Hyperlegible, ui-sans-serif, system-ui, sans-serif',
          primaryColor: isDark ? '#262626' : '#EDEFF4',
          primaryTextColor: isDark ? '#EAEAEA' : '#1B2340',
          primaryBorderColor: isDark ? '#3D3D3D' : '#D5D9E3',
          lineColor: isDark ? '#6B95FF' : '#2A4DB5',
          secondaryColor: isDark ? '#1F1F1F' : '#F6F7F9',
          tertiaryColor: isDark ? '#262626' : '#EDEFF4',
          background: isDark ? '#1A1A1A' : '#F6F7F9',
        },
        securityLevel: 'loose',
      });

      const uniqueId = `mermaid-svg-${++diagramIdCounter}-${Date.now()}`;
      const trimmedCode = code.trim();

      mermaid
        .render(uniqueId, trimmedCode)
        .then(({ svg }) => {
          if (isMounted) {
            setSvgHtml(svg);
            setError(null);
          }
        })
        .catch((err) => {
          if (isMounted) {
            console.warn('Mermaid syntax render error:', err);
            setError(err?.message || 'Invalid diagram definition');
          }
        });
    } catch (err: any) {
      if (isMounted) {
        setError(err?.message || 'Failed to initialize diagram');
      }
    }

    return () => {
      isMounted = false;
    };
  }, [code]);

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 0.25, 2.5));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 0.25, 0.5));
  const handleReset = () => setZoomLevel(1);

  if (error) {
    return (
      <div className="my-6 p-4 border border-redline/60 bg-margin text-xs font-mono text-ink rounded-xs">
        <div className="font-semibold text-redline mb-1">Diagram render error</div>
        <div className="text-pencil whitespace-pre-wrap">{error}</div>
        <pre className="mt-2 text-[11px] text-pencil bg-paper p-2 border border-rule overflow-x-auto">
          {code}
        </pre>
      </div>
    );
  }

  return (
    <>
      <div className="my-6 border border-rule bg-paper rounded-xs overflow-hidden shadow-xs font-sans group">
        {/* Controls Bar */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-margin border-b border-rule text-xs select-none">
          <span className="font-mono text-[11px] uppercase tracking-wider text-pencil">
            Architecture / Flowchart
          </span>

          <div className="flex items-center space-x-1.5">
            <span className="font-mono text-[11px] text-pencil pr-1">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              type="button"
              onClick={handleZoomIn}
              className="p-1 border border-rule bg-paper hover:border-ink hover:text-ink text-pencil rounded-xs transition-colors"
              title="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              className="p-1 border border-rule bg-paper hover:border-ink hover:text-ink text-pencil rounded-xs transition-colors"
              title="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="p-1 border border-rule bg-paper hover:border-ink hover:text-ink text-pencil rounded-xs transition-colors"
              title="Reset zoom"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <span className="text-rule select-none">|</span>
            <button
              type="button"
              onClick={() => {
                setLightboxZoom(1.3);
                setIsLightboxOpen(true);
              }}
              className="flex items-center space-x-1 px-2 py-0.5 border border-rule bg-paper hover:border-ink hover:text-ink text-pencil rounded-xs transition-colors"
              title="Expand to Fullscreen Lightbox"
            >
              <Maximize2 className="w-3 h-3" />
              <span className="text-[11px]">Expand</span>
            </button>
          </div>
        </div>

        {/* Inline Diagram Viewport */}
        <div className="p-4 bg-margin/20 overflow-x-auto flex justify-center items-center max-h-[460px] min-h-[160px]">
          {svgHtml ? (
            <div
              ref={containerRef}
              style={{
                transform: `scale(${zoomLevel})`,
                transformOrigin: 'top center',
                transition: 'transform 0.15s ease-out',
              }}
              className="w-full flex justify-center [&>svg]:max-w-full [&>svg]:max-h-[420px] [&>svg]:h-auto [&>svg]:w-auto cursor-zoom-in"
              onClick={() => {
                setLightboxZoom(1.3);
                setIsLightboxOpen(true);
              }}
              title="Click to view fullscreen lightbox"
              dangerouslySetInnerHTML={{ __html: svgHtml }}
            />
          ) : (
            <div className="text-xs text-pencil py-4 animate-pulse">Rendering diagram...</div>
          )}
        </div>
      </div>

      {/* Lightbox / Fullscreen Modal */}
      {isLightboxOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-paper/95 dark:bg-ink/95 backdrop-blur-sm animate-in fade-in duration-150">
          {/* Modal Header */}
          <div className="flex items-center justify-between px-6 py-3 border-b border-rule bg-paper">
            <div className="flex items-center space-x-3">
              <span className="font-serif font-bold text-lg text-ink">Diagram View</span>
              <span className="text-xs font-mono text-pencil border border-rule px-2 py-0.5 rounded-xs">
                {Math.round(lightboxZoom * 100)}%
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setLightboxZoom((z) => Math.min(z + 0.3, 4))}
                className="p-1.5 border border-rule bg-margin hover:border-ink hover:text-ink text-pencil rounded-xs transition-colors"
                title="Zoom in"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxZoom((z) => Math.max(z - 0.3, 0.4))}
                className="p-1.5 border border-rule bg-margin hover:border-ink hover:text-ink text-pencil rounded-xs transition-colors"
                title="Zoom out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxZoom(1.3)}
                className="p-1.5 border border-rule bg-margin hover:border-ink hover:text-ink text-pencil rounded-xs transition-colors"
                title="Reset zoom"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                className="p-1.5 border border-rule bg-paper hover:bg-margin hover:text-ink text-pencil rounded-xs ml-3 transition-colors"
                title="Close (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Modal Pan/Zoom Canvas */}
          <div
            className="flex-1 overflow-auto p-12 flex items-center justify-center cursor-grab active:cursor-grabbing"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsLightboxOpen(false);
            }}
          >
            <div
              style={{
                transform: `scale(${lightboxZoom})`,
                transformOrigin: 'center center',
                transition: 'transform 0.15s ease-out',
              }}
              className="flex justify-center items-center [&>svg]:max-w-none [&>svg]:h-auto shadow-sm"
              dangerouslySetInnerHTML={{ __html: svgHtml }}
            />
          </div>
        </div>
      )}
    </>
  );
}
