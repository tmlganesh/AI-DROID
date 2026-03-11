import React, { useState, useEffect, useCallback } from 'react';
import Split from 'react-split';
import WorkingEditor from './components/WorkingEditor';
import WorkingFileTree from './components/NewWorkingFileTree';
import { Play, Zap, MessageSquare, FolderOpen, Search, AlertTriangle, Terminal, Menu, X, Plus } from 'lucide-react';

function WorkingApp() {
  // Core state
  const [workspaceFolder, setWorkspaceFolder] = useState(null);
  const [openFiles, setOpenFiles] = useState([]);
  const [activeFile, setActiveFile] = useState(null);
  const [terminalOutput, setTerminalOutput] = useState('Welcome to VLSI Droid - Professional VLSI Development Environment\n');
  
  // UI state
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [terminalVisible, setTerminalVisible] = useState(true);
  const [aiPanelOpen, setAiPanelOpen] = useState(false);
  
  // Editor state
  const [unsavedFiles, setUnsavedFiles] = useState(new Set());
  const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 });

  // Event listeners for custom events
  useEffect(() => {
    const handleCreateSampleFile = (event) => {
      const file = event.detail;
      setOpenFiles(prev => {
        const exists = prev.find(f => f.path === file.path);
        if (exists) return prev;
        return [...prev, file];
      });
      setActiveFile(file);
    };

    const handleOpenWorkspace = (event) => {
      setWorkspaceFolder(event.detail.workspace);
      setTerminalOutput(prev => prev + `\nOpened workspace: ${event.detail.workspace}\n`);
    };

    window.addEventListener('createSampleFile', handleCreateSampleFile);
    window.addEventListener('openWorkspace', handleOpenWorkspace);

    return () => {
      window.removeEventListener('createSampleFile', handleCreateSampleFile);
      window.removeEventListener('openWorkspace', handleOpenWorkspace);
    };
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'P') {
        e.preventDefault();
        alert('Command Palette - Feature coming soon!');
      } else if (e.ctrlKey && !e.shiftKey && e.key === 'p') {
        e.preventDefault();
        alert('Quick Open - Feature coming soon!');
      } else if (e.ctrlKey && e.key === 'b') {
        e.preventDefault();
        setSidebarVisible(!sidebarVisible);
      } else if (e.ctrlKey && e.key === '`') {
        e.preventDefault();
        setTerminalVisible(!terminalVisible);
      } else if (e.ctrlKey && e.key === 'n') {
        e.preventDefault();
        createNewFile();
      } else if (e.ctrlKey && e.key === 'w') {
        e.preventDefault();
        if (activeFile) closeFile(activeFile.path);
      } else if (e.key === 'F5') {
        e.preventDefault();
        runSimulation();
      } else if (e.key === 'F7') {
        e.preventDefault();
        compileVerilog();
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [activeFile, sidebarVisible, terminalVisible]);

  const createNewFile = useCallback(() => {
    const fileName = `untitled-${Date.now()}.v`;
    const newFile = {
      path: fileName,
      name: fileName,
      content: `// New Verilog file
module untitled(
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

endmodule`
    };
    
    setOpenFiles(prev => [...prev, newFile]);
    setActiveFile(newFile);
    setUnsavedFiles(prev => new Set([...prev, fileName]));
  }, []);

  const openFile = useCallback((file) => {
    const exists = openFiles.find(f => f.path === file.path);
    if (!exists) {
      setOpenFiles(prev => [...prev, file]);
    }
    setActiveFile(file);
  }, [openFiles]);

  const closeFile = (filePath) => {
    const newOpenFiles = openFiles.filter(f => f.path !== filePath);
    setOpenFiles(newOpenFiles);
    
    if (activeFile?.path === filePath) {
      setActiveFile(newOpenFiles.length > 0 ? newOpenFiles[0] : null);
    }
    
    setUnsavedFiles(prev => {
      const newSet = new Set(prev);
      newSet.delete(filePath);
      return newSet;
    });
  };

  const saveFile = useCallback((filePath, content) => {
    setOpenFiles(prev => 
      prev.map(f => f.path === filePath ? { ...f, content } : f)
    );
    setUnsavedFiles(prev => {
      const newSet = new Set(prev);
      newSet.delete(filePath);
      return newSet;
    });
    setTerminalOutput(prev => prev + `Saved: ${filePath}\n`);
  }, []);

  const compileVerilog = useCallback(() => {
    if (!activeFile) {
      setTerminalOutput(prev => prev + 'No active file to compile\n');
      return;
    }
    
    setTerminalOutput(prev => prev + `\n=== Compiling ${activeFile.name} ===\n`);
    setTerminalOutput(prev => prev + 'iverilog -o simulation ' + activeFile.name + '\n');
    
    // Simulate compilation
    setTimeout(() => {
      if (activeFile.content.includes('syntax error') || activeFile.content.includes('error')) {
        setTerminalOutput(prev => prev + 'Compilation failed: Syntax error detected\n');
      } else {
        setTerminalOutput(prev => prev + 'Compilation successful!\n');
      }
    }, 1000);
  }, [activeFile]);

  const runSimulation = useCallback(() => {
    if (!activeFile) {
      setTerminalOutput(prev => prev + 'No active file to simulate\n');
      return;
    }
    
    setTerminalOutput(prev => prev + `\n=== Running Simulation ===\n`);
    setTerminalOutput(prev => prev + 'vvp simulation\n');
    
    // Simulate running
    setTimeout(() => {
      setTerminalOutput(prev => prev + 'VCD info: dumpfile simulation.vcd opened for output.\n');
      setTerminalOutput(prev => prev + 'Simulation completed successfully!\n');
      setTerminalOutput(prev => prev + 'Generated waveform: simulation.vcd\n');
    }, 1500);
  }, [activeFile]);

  const openWorkspace = () => {
    const mockWorkspace = 'C:/Projects/VLSIProject';
    setWorkspaceFolder(mockWorkspace);
    setTerminalOutput(prev => prev + `\nOpened workspace: ${mockWorkspace}\n`);
  };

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
              onClick={openWorkspace}
              className="flex items-center space-x-1 px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm"
            >
              <FolderOpen className="w-4 h-4" />
              <span>Open Project</span>
            </button>

            <button
              onClick={createNewFile}
              className="flex items-center space-x-1 px-3 py-1 bg-green-700 hover:bg-green-600 rounded text-sm"
            >
              <Plus className="w-4 h-4" />
              <span>New File</span>
            </button>

            <div className="h-6 w-px bg-gray-600"></div>
            
            <button
              onClick={compileVerilog}
              disabled={!activeFile}
              className="flex items-center space-x-1 px-3 py-1 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 disabled:cursor-not-allowed rounded text-sm"
              title="Compile (F7)"
            >
              <span>🔧</span>
              <span>Compile</span>
            </button>
            
            <button
              onClick={runSimulation}
              disabled={!activeFile}
              className="flex items-center space-x-1 px-3 py-1 bg-green-600 hover:bg-green-500 disabled:bg-gray-600 disabled:cursor-not-allowed rounded text-sm"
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
            onClick={() => setAiPanelOpen(!aiPanelOpen)}
            className={`flex items-center space-x-1 px-3 py-1 rounded text-sm ${
              aiPanelOpen ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>AI Assistant</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Split
          direction="vertical"
          sizes={terminalVisible ? [70, 30] : [100]}
          className="flex-1"
        >
          {/* Top Section */}
          <Split
            sizes={sidebarVisible ? (aiPanelOpen ? [20, 50, 30] : [25, 75]) : (aiPanelOpen ? [70, 30] : [100])}
            className="flex"
          >
            {/* Sidebar */}
            {sidebarVisible && (
              <div className="bg-gray-800 border-r border-gray-700">
                <WorkingFileTree 
                  workspaceFolder={workspaceFolder}
                  onFileOpen={openFile}
                  onFileCreate={openFile}
                />
              </div>
            )}

            {/* Editor Area */}
            <div className="flex flex-col">
              {/* File Tabs */}
              {openFiles.length > 0 && (
                <div className="bg-gray-800 border-b border-gray-700 flex overflow-x-auto flex-shrink-0">
                  {openFiles.map(file => (
                    <div
                      key={file.path}
                      className={`flex items-center space-x-2 px-4 py-2 cursor-pointer border-r border-gray-700 min-w-0 ${
                        activeFile?.path === file.path ? 'bg-gray-700' : 'bg-gray-800 hover:bg-gray-700'
                      }`}
                      onClick={() => setActiveFile(file)}
                    >
                      <span className="text-sm truncate">
                        {unsavedFiles.has(file.path) && <span className="text-yellow-400">● </span>}
                        {file.name}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          closeFile(file.path);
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
              <div className="flex-1">
                <WorkingEditor
                  file={activeFile}
                  onFileChange={(content) => {
                    if (activeFile) {
                      setActiveFile({...activeFile, content});
                      setOpenFiles(prev => 
                        prev.map(f => f.path === activeFile.path ? {...f, content} : f)
                      );
                      setUnsavedFiles(prev => new Set([...prev, activeFile.path]));
                    }
                  }}
                  onSave={saveFile}
                  onCursorChange={setCursorPosition}
                />
              </div>
            </div>

            {/* AI Panel */}
            {aiPanelOpen && (
              <div className="bg-gray-800 border-l border-gray-700 p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">AI Assistant</h3>
                  <button
                    onClick={() => setAiPanelOpen(false)}
                    className="text-gray-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="space-y-3">
                  <div className="bg-gray-700 p-3 rounded">
                    <p className="text-sm">👋 Hello! I'm your AI assistant for VLSI development.</p>
                  </div>
                  
                  <button className="w-full text-left p-2 bg-blue-600 hover:bg-blue-700 rounded text-sm">
                    Generate Testbench
                  </button>
                  
                  <button className="w-full text-left p-2 bg-purple-600 hover:bg-purple-700 rounded text-sm">
                    Optimize Code
                  </button>
                  
                  <button className="w-full text-left p-2 bg-green-600 hover:bg-green-700 rounded text-sm">
                    Explain Code
                  </button>
                </div>
              </div>
            )}
          </Split>

          {/* Terminal */}
          {terminalVisible && (
            <div className="bg-gray-900 border-t border-gray-700">
              <div className="bg-gray-800 px-4 py-2 border-b border-gray-700 flex items-center justify-between">
                <span className="text-sm text-gray-300">Terminal</span>
                <button
                  onClick={() => setTerminalOutput('Welcome to VLSI Droid - Professional VLSI Development Environment\n')}
                  className="text-xs text-gray-400 hover:text-white"
                >
                  Clear
                </button>
              </div>
              <div className="p-4 font-mono text-sm text-green-400 overflow-auto" style={{ maxHeight: '200px' }}>
                <pre className="whitespace-pre-wrap">{terminalOutput}</pre>
                <div className="flex items-center">
                  <span className="text-blue-400">VLSI-Droid:~$ </span>
                  <span className="ml-1 animate-pulse">_</span>
                </div>
              </div>
            </div>
          )}
        </Split>
      </div>

      {/* Status Bar */}
      <div className="bg-gray-800 border-t border-gray-700 px-4 py-1 text-xs text-gray-400 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center space-x-4">
          <span>🚀 VLSI Droid v1.0.0</span>
          <span>Ready</span>
          {activeFile && <span>📄 {activeFile.name}</span>}
        </div>
        <div className="flex items-center space-x-4">
          <span>Ln {cursorPosition.line}, Col {cursorPosition.column}</span>
          <span>Verilog</span>
          <span>UTF-8</span>
        </div>
      </div>
    </div>
  );
}

export default WorkingApp;
