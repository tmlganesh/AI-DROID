import React from 'react';
import { Cpu, FileText, GitBranch, AlertTriangle, CheckCircle } from 'lucide-react';

const StatusBar = ({ 
  activeFile, 
  problems, 
  isSimulating, 
  currentLine = 1, 
  currentColumn = 1,
  encoding = 'UTF-8',
  lineEnding = 'CRLF',
  indentation = 'Spaces: 2'
}) => {
  const errorCount = problems.filter(p => p.severity === 'error').length;
  const warningCount = problems.filter(p => p.severity === 'warning').length;

  return (
    <div className="bg-blue-600 text-white px-2 py-1 text-xs flex items-center justify-between">
      {/* Left side */}
      <div className="flex items-center space-x-4">
        {/* Git branch indicator */}
        <div className="flex items-center space-x-1">
          <GitBranch className="w-3 h-3" />
          <span>main</span>
        </div>
        
        {/* Problems indicator */}
        {(errorCount > 0 || warningCount > 0) && (
          <div className="flex items-center space-x-2">
            {errorCount > 0 && (
              <div className="flex items-center space-x-1 text-red-300">
                <AlertTriangle className="w-3 h-3" />
                <span>{errorCount}</span>
              </div>
            )}
            {warningCount > 0 && (
              <div className="flex items-center space-x-1 text-yellow-300">
                <AlertTriangle className="w-3 h-3" />
                <span>{warningCount}</span>
              </div>
            )}
          </div>
        )}
        
        {/* Simulation status */}
        {isSimulating && (
          <div className="flex items-center space-x-1 text-green-300">
            <Cpu className="w-3 h-3 animate-pulse" />
            <span>Simulating...</span>
          </div>
        )}
      </div>

      {/* Right side */}
      <div className="flex items-center space-x-4">
        {/* Cursor position */}
        {activeFile && (
          <span>Ln {currentLine}, Col {currentColumn}</span>
        )}
        
        {/* File info */}
        {activeFile && (
          <>
            <span>{indentation}</span>
            <span>{encoding}</span>
            <span>{lineEnding}</span>
            
            {/* Language mode */}
            <div className="flex items-center space-x-1">
              <FileText className="w-3 h-3" />
              <span>
                {activeFile.name.endsWith('.v') || activeFile.name.endsWith('.sv') 
                  ? 'Verilog' 
                  : activeFile.name.endsWith('.vhd') || activeFile.name.endsWith('.vhdl')
                  ? 'VHDL'
                  : 'Plain Text'}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default StatusBar;
