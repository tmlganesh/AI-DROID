import React, { useState, useEffect, useCallback } from 'react';
import { Play, Zap, MessageSquare, FolderOpen, Search, AlertTriangle, Terminal, Menu, X, Plus } from 'lucide-react';

// Simple inline components to avoid import issues
const SimpleFileTree = ({ visible }) => {
  if (!visible) return null;
  
  return (
    <div className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col">
      <div className="p-2 border-b border-gray-700 flex items-center justify-between">
        <span className="text-sm font-medium text-gray-300">Explorer</span>
        <button className="p-1 hover:bg-gray-700 rounded" title="New File">
          <Plus className="w-4 h-4 text-gray-400" />
        </button>
      </div>
      
      <div className="flex-1 p-4 text-center text-gray-500">
        <FolderOpen className="w-8 h-8 mx-auto mb-2" />
        <p className="text-sm">No workspace folder selected</p>
        <p className="text-xs mt-1">Click "Open Project" to get started</p>
        
        <div className="mt-4 space-y-2">
          <button 
            className="w-full text-left px-2 py-1 text-sm text-gray-400 hover:bg-gray-700 rounded"
            onClick={() => alert('Open Project functionality will be added here')}
          >
            📁 Open Project...
          </button>
          <button 
            className="w-full text-left px-2 py-1 text-sm text-gray-400 hover:bg-gray-700 rounded"
            onClick={() => alert('New Project functionality will be added here')}
          >
            ⚡ New VLSI Project...
          </button>
        </div>
      </div>
    </div>
  );
};

const SimpleEditor = ({ activeFile }) => {
  if (!activeFile) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-900 text-gray-500">
        <div className="text-center">
          <div className="text-6xl mb-4">⚡</div>
          <h2 className="text-3xl mb-2 font-bold text-white">VLSI Droid</h2>
          <p className="text-xl mb-8 text-blue-400">Professional VLSI Development Environment</p>
          
          <div className="grid grid-cols-2 gap-4 max-w-2xl">
            <div className="bg-gray-800 p-6 rounded-lg">
              <h3 className="text-lg font-semibold mb-3 text-white">🚀 Quick Start</h3>
              <div className="space-y-2 text-sm">
                <button className="block w-full text-left px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded">
                  Create New Project
                </button>
                <button className="block w-full text-left px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded">
                  Open Existing Project
                </button>
              </div>
            </div>
            
            <div className="bg-gray-800 p-6 rounded-lg">
              <h3 className="text-lg font-semibold mb-3 text-white">📝 Templates</h3>
              <div className="space-y-2 text-sm text-gray-400">
                <div>📄 Basic Verilog Module</div>
                <div>🔄 Counter Design</div>
                <div>🧠 Simple Processor</div>
                <div>💾 Memory Module</div>
                <div>⚡ State Machine</div>
              </div>
            </div>
            
            <div className="bg-gray-800 p-6 rounded-lg">
              <h3 className="text-lg font-semibold mb-3 text-white">🛠️ Tools</h3>
              <div className="space-y-2 text-sm text-gray-400">
                <div>🔧 Icarus Verilog Compiler</div>
                <div>📊 Waveform Viewer</div>
                <div>⚙️ Synthesis Engine</div>
                <div>⏱️ Timing Analysis</div>
              </div>
            </div>
            
            <div className="bg-gray-800 p-6 rounded-lg">
              <h3 className="text-lg font-semibold mb-3 text-white">🤖 AI Features</h3>
              <div className="space-y-2 text-sm text-gray-400">
                <div>💬 Code Assistant</div>
                <div>🧪 Testbench Generator</div>
                <div>⚡ Code Optimization</div>
                <div>📖 Documentation Help</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="flex-1 bg-gray-900 p-4">
      <div className="bg-gray-800 rounded p-4 h-full">
        <h3 className="text-white mb-2">Editor: {activeFile.name}</h3>
        <textarea 
          className="w-full h-full bg-gray-900 text-green-400 font-mono p-4 rounded resize-none"
          defaultValue={activeFile.content}
          style={{ minHeight: '400px' }}
        />
      </div>
    </div>
  );
};

const SimpleTerminal = ({ visible }) => {
  if (!visible) return null;
  
  return (
    <div className="h-48 bg-gray-900 border-t border-gray-700">
      <div className="bg-gray-800 px-4 py-2 border-b border-gray-700">
        <span className="text-sm text-gray-300">Terminal</span>
      </div>
      <div className="p-4 font-mono text-sm text-green-400">
        <div>Welcome to VLSI Droid - Professional VLSI Development Environment</div>
        <div>Ready for VLSI development! 🚀</div>
        <div className="mt-2 text-gray-500">
          Use the toolbar buttons to compile, simulate, and analyze your designs.
        </div>
      </div>
    </div>
  );
};

function FullVLSIApp() {
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [terminalVisible, setTerminalVisible] = useState(true);
  const [activeFile, setActiveFile] = useState(null);
  const [files, setFiles] = useState([]);

  // Test file creation
  const createTestFile = useCallback(() => {
    const testFile = {
      name: 'test_module.v',
      path: 'test_module.v',
      content: `// Test Verilog Module
module test_module(
    input wire clk,
    input wire reset,
    input wire [7:0] data_in,
    output reg [7:0] data_out
);

    always @(posedge clk or posedge reset) begin
        if (reset)
            data_out <= 8'b0;
        else
            data_out <= data_in;
    end

endmodule
`
    };
    
    setFiles([testFile]);
    setActiveFile(testFile);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.key === 'b') {
        e.preventDefault();
        setSidebarVisible(!sidebarVisible);
      } else if (e.ctrlKey && e.key === '`') {
        e.preventDefault();
        setTerminalVisible(!terminalVisible);
      } else if (e.ctrlKey && e.key === 'n') {
        e.preventDefault();
        createTestFile();
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [sidebarVisible, terminalVisible, createTestFile]);

  return (
    <div className="h-screen flex flex-col bg-gray-900 text-white overflow-hidden">
      {/* Toolbar */}
      <div className="bg-gray-800 border-b border-gray-700 px-4 py-2 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Zap className="w-6 h-6 text-blue-500" />
            <span className="font-bold text-lg">VLSI Droid</span>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setSidebarVisible(!sidebarVisible)}
              className="p-2 hover:bg-gray-700 rounded"
              title="Toggle Sidebar (Ctrl+B)"
            >
              <Menu className="w-4 h-4" />
            </button>
            
            <button 
              onClick={() => alert('Open Project - Feature coming soon!')}
              className="flex items-center space-x-1 px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm"
            >
              <FolderOpen className="w-4 h-4" />
              <span>Open Project</span>
            </button>

            <button 
              onClick={() => alert('New Project - Feature coming soon!')}
              className="flex items-center space-x-1 px-3 py-1 bg-green-700 hover:bg-green-600 rounded text-sm"
            >
              <Plus className="w-4 h-4" />
              <span>New Project</span>
            </button>

            <div className="h-6 w-px bg-gray-600"></div>
            
            <button 
              onClick={createTestFile}
              className="flex items-center space-x-1 px-2 py-1 hover:bg-gray-700 rounded text-xs"
              title="Create Test Verilog File (Ctrl+N)"
            >
              <span>📄</span>
              <span>New File</span>
            </button>
            
            <button 
              onClick={() => alert('Compile - Feature coming soon!')}
              className="flex items-center space-x-1 px-3 py-1 bg-blue-600 hover:bg-blue-500 rounded text-sm"
              title="Compile (F7)"
            >
              <span>🔧</span>
              <span>Compile</span>
            </button>
            
            <button 
              onClick={() => alert('Simulate - Feature coming soon!')}
              className="flex items-center space-x-1 px-3 py-1 bg-green-600 hover:bg-green-500 rounded text-sm"
              title="Simulate (F5)"
            >
              <Play className="w-4 h-4" />
              <span>Simulate</span>
            </button>
            
            <button 
              onClick={() => setTerminalVisible(!terminalVisible)}
              className={`p-2 rounded ${terminalVisible ? 'bg-blue-600' : 'hover:bg-gray-700'}`}
              title="Toggle Terminal (Ctrl+`)"
            >
              <Terminal className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button 
            onClick={() => alert('AI Assistant - Feature coming soon!')}
            className="flex items-center space-x-1 px-3 py-1 bg-blue-600 rounded text-sm"
          >
            <MessageSquare className="w-4 h-4" />
            <span>AI Assistant</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar */}
          <SimpleFileTree visible={sidebarVisible} />

          {/* Editor Area */}
          <div className="flex-1 flex flex-col">
            {/* File Tabs */}
            {files.length > 0 && (
              <div className="bg-gray-800 border-b border-gray-700 flex overflow-x-auto flex-shrink-0">
                {files.map(file => (
                  <div
                    key={file.path}
                    className={`flex items-center space-x-2 px-4 py-2 cursor-pointer border-r border-gray-700 min-w-0 ${
                      activeFile?.path === file.path ? 'bg-gray-700' : 'bg-gray-800 hover:bg-gray-700'
                    }`}
                    onClick={() => setActiveFile(file)}
                  >
                    <span className="text-sm truncate">{file.name}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setFiles(files.filter(f => f.path !== file.path));
                        if (activeFile?.path === file.path) {
                          setActiveFile(null);
                        }
                      }}
                      className="text-gray-400 hover:text-white flex-shrink-0"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            {/* Editor */}
            <SimpleEditor activeFile={activeFile} />
          </div>
        </div>

        {/* Terminal */}
        <SimpleTerminal visible={terminalVisible} />
      </div>

      {/* Status Bar */}
      <div className="bg-gray-800 border-t border-gray-700 px-4 py-1 text-xs text-gray-400 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center space-x-4">
          <span>🚀 VLSI Droid v1.0.0</span>
          <span>Ready</span>
          {activeFile && <span>📄 {activeFile.name}</span>}
        </div>
        <div className="flex items-center space-x-4">
          <span>Ln 1, Col 1</span>
          <span>Verilog</span>
          <span>UTF-8</span>
        </div>
      </div>
    </div>
  );
}

export default FullVLSIApp;
