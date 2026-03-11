import React, { useEffect, useRef } from 'react';
import { Activity, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

const WaveformViewer = ({ data }) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  
  const [zoom, setZoom] = React.useState(1);
  const [offset, setOffset] = React.useState(0);
  const [signals, setSignals] = React.useState([]);
  const [timeScale, setTimeScale] = React.useState(1);
  const [isDragging, setIsDragging] = React.useState(false);
  const [lastMouseX, setLastMouseX] = React.useState(0);

  useEffect(() => {
    if (data) {
      parseVCDData(data);
    }
  }, [data]);

  useEffect(() => {
    drawWaveforms();
  }, [signals, zoom, offset]);

  const parseVCDData = (vcdContent) => {
    // Simple VCD parser - in a real implementation, use a proper VCD parser library
    const lines = vcdContent.split('\n');
    const parsedSignals = [];
    const variables = {};
    let currentTime = 0;
    let timeValues = {};
    
    let inHeader = true;
    
    for (const line of lines) {
      const trimmed = line.trim();
      
      if (trimmed.startsWith('$var')) {
        const parts = trimmed.split(' ');
        if (parts.length >= 5) {
          const type = parts[1];
          const size = parseInt(parts[2]);
          const identifier = parts[3];
          const name = parts[4];
          
          variables[identifier] = {
            name: name,
            type: type,
            size: size,
            values: []
          };
        }
      } else if (trimmed.startsWith('$enddefinitions')) {
        inHeader = false;
      } else if (!inHeader) {
        if (trimmed.startsWith('#')) {
          // Time change
          currentTime = parseInt(trimmed.substring(1));
        } else if (trimmed.length > 0) {
          // Value change
          if (trimmed.startsWith('b')) {
            // Binary vector
            const spaceIndex = trimmed.indexOf(' ');
            if (spaceIndex > 0) {
              const value = trimmed.substring(1, spaceIndex);
              const identifier = trimmed.substring(spaceIndex + 1);
              if (variables[identifier]) {
                variables[identifier].values.push({ time: currentTime, value: value });
              }
            }
          } else if (trimmed.length >= 2) {
            // Scalar value
            const value = trimmed[0];
            const identifier = trimmed.substring(1);
            if (variables[identifier]) {
              variables[identifier].values.push({ time: currentTime, value: value });
            }
          }
        }
      }
    }
    
    // Convert to display format
    const displaySignals = Object.values(variables).map(variable => ({
      name: variable.name,
      type: variable.type,
      size: variable.size,
      values: variable.values
    }));
    
    setSignals(displaySignals);
    
    // Calculate time scale
    if (displaySignals.length > 0) {
      const maxTime = Math.max(...displaySignals.flatMap(s => s.values.map(v => v.time)));
      setTimeScale(maxTime > 0 ? maxTime : 100);
    }
  };

  const drawWaveforms = () => {
    const canvas = canvasRef.current;
    if (!canvas || signals.length === 0) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    // Clear canvas
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(0, 0, width, height);
    
    const signalHeight = Math.min(60, height / signals.length);
    const timeWidth = width - 150; // Reserve space for signal names
    const timePerPixel = timeScale / (timeWidth * zoom);
    
    signals.forEach((signal, index) => {
      const y = index * signalHeight;
      
      // Draw signal name background
      ctx.fillStyle = '#374151';
      ctx.fillRect(0, y, 150, signalHeight);
      
      // Draw signal name
      ctx.fillStyle = '#e5e7eb';
      ctx.font = '12px monospace';
      ctx.fillText(signal.name, 5, y + signalHeight / 2 + 4);
      
      // Draw separator line
      ctx.strokeStyle = '#4b5563';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(150, y);
      ctx.lineTo(width, y);
      ctx.stroke();
      
      // Draw waveform
      if (signal.values.length > 0) {
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        let lastValue = '0';
        let lastX = 150 - offset;
        
        for (let i = 0; i < signal.values.length; i++) {
          const value = signal.values[i];
          const x = 150 + (value.time / timePerPixel) - offset;
          
          if (x >= 150 && lastX <= width) {
            // Draw horizontal line for previous value
            if (i > 0) {
              const waveY = lastValue === '1' || lastValue === 'x' || lastValue === 'z' ? 
                y + 10 : y + signalHeight - 10;
              ctx.moveTo(Math.max(150, lastX), waveY);
              ctx.lineTo(Math.min(width, x), waveY);
            }
            
            // Draw vertical transition
            if (value.value !== lastValue) {
              const fromY = lastValue === '1' || lastValue === 'x' || lastValue === 'z' ? 
                y + 10 : y + signalHeight - 10;
              const toY = value.value === '1' || value.value === 'x' || value.value === 'z' ? 
                y + 10 : y + signalHeight - 10;
              
              ctx.moveTo(x, fromY);
              ctx.lineTo(x, toY);
            }
          }
          
          lastValue = value.value;
          lastX = x;
        }
        
        // Draw final segment
        if (lastX < width) {
          const waveY = lastValue === '1' || lastValue === 'x' || lastValue === 'z' ? 
            y + 10 : y + signalHeight - 10;
          ctx.moveTo(lastX, waveY);
          ctx.lineTo(width, waveY);
        }
        
        ctx.stroke();
      }
    });
    
    // Draw time axis
    ctx.strokeStyle = '#6b7280';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(150, height - 20);
    ctx.lineTo(width, height - 20);
    ctx.stroke();
    
    // Draw time markers
    ctx.fillStyle = '#9ca3af';
    ctx.font = '10px monospace';
    const timeStep = Math.pow(10, Math.floor(Math.log10(timePerPixel * 50)));
    for (let time = 0; time <= timeScale; time += timeStep) {
      const x = 150 + (time / timePerPixel) - offset;
      if (x >= 150 && x <= width) {
        ctx.beginPath();
        ctx.moveTo(x, height - 25);
        ctx.lineTo(x, height - 15);
        ctx.stroke();
        ctx.fillText(time.toString(), x - 10, height - 5);
      }
    }
  };

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setLastMouseX(e.clientX);
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      const deltaX = e.clientX - lastMouseX;
      setOffset(prev => Math.max(0, prev - deltaX));
      setLastMouseX(e.clientX);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev * 1.5, 10));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev / 1.5, 0.1));
  };

  const handleReset = () => {
    setZoom(1);
    setOffset(0);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    
    if (canvas && container) {
      const resizeCanvas = () => {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
        drawWaveforms();
      };
      
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas);
      
      return () => window.removeEventListener('resize', resizeCanvas);
    }
  }, []);

  if (!data) {
    return (
      <div className="h-full flex flex-col bg-gray-900">
        <div className="px-3 py-2 bg-gray-800 border-b border-gray-700 flex items-center space-x-2">
          <Activity className="w-4 h-4 text-yellow-400" />
          <span className="text-sm font-medium text-gray-300">Waveform Viewer</span>
        </div>
        <div className="flex-1 flex items-center justify-center text-gray-500">
          <div className="text-center">
            <Activity className="w-12 h-12 mx-auto mb-3 text-gray-600" />
            <p className="text-sm">No waveform data available</p>
            <p className="text-xs mt-1">Run a simulation to generate VCD output</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-900">
      {/* Header with controls */}
      <div className="px-3 py-2 bg-gray-800 border-b border-gray-700 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Activity className="w-4 h-4 text-yellow-400" />
          <span className="text-sm font-medium text-gray-300">Waveform Viewer</span>
        </div>
        
        <div className="flex items-center space-x-1">
          <button
            onClick={handleZoomIn}
            className="p-1 hover:bg-gray-700 rounded"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4 text-gray-400" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-1 hover:bg-gray-700 rounded"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4 text-gray-400" />
          </button>
          <button
            onClick={handleReset}
            className="p-1 hover:bg-gray-700 rounded"
            title="Reset View"
          >
            <RotateCcw className="w-4 h-4 text-gray-400" />
          </button>
          <span className="text-xs text-gray-500 ml-2">
            Zoom: {zoom.toFixed(1)}x
          </span>
        </div>
      </div>

      {/* Waveform canvas */}
      <div 
        ref={containerRef}
        className="flex-1 relative overflow-hidden cursor-grab"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0"
          style={{ width: '100%', height: '100%' }}
        />
      </div>
    </div>
  );
};

export default WaveformViewer;
