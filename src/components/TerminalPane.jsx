import React, { useRef, useEffect } from 'react';
import { Terminal } from 'lucide-react';

const TerminalPane = ({ output }) => {
  const terminalRef = useRef(null);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [output]);

  return (
    <div className="h-full flex flex-col bg-gray-900">
      {/* Header */}
      <div className="px-3 py-2 bg-gray-800 border-b border-gray-700 flex items-center space-x-2">
        <Terminal className="w-4 h-4 text-green-400" />
        <span className="text-sm font-medium text-gray-300">Terminal</span>
      </div>

      {/* Terminal Output */}
      <div 
        ref={terminalRef}
        className="flex-1 p-3 font-mono text-sm text-green-400 bg-gray-900 overflow-auto"
      >
        {output ? (
          <pre className="whitespace-pre-wrap">{output}</pre>
        ) : (
          <div className="text-gray-500">
            Terminal output will appear here when you run simulations...
          </div>
        )}
      </div>
    </div>
  );
};

export default TerminalPane;
