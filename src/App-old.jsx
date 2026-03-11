import React, { useState, useEffect, useCallback, useRef } from 'react';
import Split from 'react-split';
import FileTree from './components/FileTree';
import Editor from './components/Editor';
import AIChat from './components/AIChat';
import TerminalPane from './components/TerminalPane';
import WaveformViewer from './components/WaveformViewer';
import Toolbar from './components/Toolbar';
import StatusBar from './components/StatusBar';
import CommandPalette from './components/CommandPalette';
import QuickOpen from './components/QuickOpen';
import SearchPanel from './components/SearchPanel';
import ProblemsPanel from './components/ProblemsPanel';
import OutputPanel from './components/OutputPanel';
import { Play, Zap, MessageSquare, FolderOpen, Search, AlertTriangle, Terminal } from 'lucide-react';

function App() {
  const [workspaceFolder, setWorkspaceFolder] = useState(null);
  const [openFiles, setOpenFiles] = useState([]);
  const [activeFile, setActiveFile] = useState(null);
  const [aiPanelOpen, setAiPanelOpen] = useState(false);
  const [terminalOutput, setTerminalOutput] = useState('');
  const [waveformData, setWaveformData] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);
  
  // VS Code-like features
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [quickOpenOpen, setQuickOpenOpen] = useState(false);
  const [searchPanelOpen, setSearchPanelOpen] = useState(false);
  const [problemsPanelOpen, setProblemsPanelOpen] = useState(false);
  const [outputPanelOpen, setOutputPanelOpen] = useState(false);
  const [terminalPanelOpen, setTerminalPanelOpen] = useState(true);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [zenMode, setZenMode] = useState(false);
  
  // Editor state
  const [unsavedFiles, setUnsavedFiles] = useState(new Set());
  const [recentFiles, setRecentFiles] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [problems, setProblems] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [terminalHistory, setTerminalHistory] = useState([]);
  
  // Editor features
  const [miniMapEnabled, setMiniMapEnabled] = useState(true);
  const [wordWrapEnabled, setWordWrapEnabled] = useState(true);
  const [lineNumbersEnabled, setLineNumbersEnabled] = useState(true);
  const [bracketMatchingEnabled, setBracketMatchingEnabled] = useState(true);
  
  // References for keyboard shortcuts
  const editorRef = useRef(null);
  const lastActiveTime = useRef(Date.now());

  useEffect(() => {
    // Load workspace from localStorage if available
    const savedWorkspace = localStorage.getItem('vlsiDroidWorkspace');
    if (savedWorkspace) {
      setWorkspaceFolder(savedWorkspace);
    }
    
    // Load recent files
    const savedRecentFiles = localStorage.getItem('vlsiDroidRecentFiles');
    if (savedRecentFiles) {
      setRecentFiles(JSON.parse(savedRecentFiles));
    }
    
    // Load editor preferences
    const savedPreferences = localStorage.getItem('vlsiDroidPreferences');
    if (savedPreferences) {
      const prefs = JSON.parse(savedPreferences);
      setMiniMapEnabled(prefs.miniMapEnabled ?? true);
      setWordWrapEnabled(prefs.wordWrapEnabled ?? true);
      setLineNumbersEnabled(prefs.lineNumbersEnabled ?? true);
      setBracketMatchingEnabled(prefs.bracketMatchingEnabled ?? true);
    }
    
    // Keyboard shortcuts
    const handleKeyDown = (e) => {
      // Command Palette (Ctrl+Shift+P)
      if (e.ctrlKey && e.shiftKey && e.key === 'P') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
      // Quick Open (Ctrl+P)
      else if (e.ctrlKey && !e.shiftKey && e.key === 'p') {
        e.preventDefault();
        setQuickOpenOpen(true);
      }
      // Search (Ctrl+Shift+F)
      else if (e.ctrlKey && e.shiftKey && e.key === 'F') {
        e.preventDefault();
        setSearchPanelOpen(!searchPanelOpen);
      }
      // Toggle Sidebar (Ctrl+B)
      else if (e.ctrlKey && e.key === 'b') {
        e.preventDefault();
        setSidebarVisible(!sidebarVisible);
      }
      // Toggle Terminal (Ctrl+`)
      else if (e.ctrlKey && e.key === '`') {
        e.preventDefault();
        setTerminalPanelOpen(!terminalPanelOpen);
      }
      // Save All (Ctrl+K, S)
      else if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        // Wait for next key
        const handleSecondKey = (e2) => {
          if (e2.key === 's') {
            saveAllFiles();
          }
          document.removeEventListener('keydown', handleSecondKey);
        };
        document.addEventListener('keydown', handleSecondKey);
      }
      // Close File (Ctrl+W)
      else if (e.ctrlKey && e.key === 'w') {
        e.preventDefault();
        if (activeFile) {
          closeFile(activeFile.path);
        }
      }
      // New File (Ctrl+N)
      else if (e.ctrlKey && e.key === 'n') {
        e.preventDefault();
        createNewFile();
      }
      // Zen Mode (Ctrl+K, Z)
      else if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        const handleSecondKey = (e2) => {
          if (e2.key === 'z') {
            setZenMode(!zenMode);
          }
          document.removeEventListener('keydown', handleSecondKey);
        };
        document.addEventListener('keydown', handleSecondKey);
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [activeFile, searchPanelOpen, sidebarVisible, terminalPanelOpen, zenMode]);

  // Helper functions for VS Code-like features
  const saveAllFiles = useCallback(async () => {
    const promises = openFiles.map(file => {
      if (unsavedFiles.has(file.path)) {
        return saveFile(file.path, file.content);
      }
      return Promise.resolve(true);
    });
    
    await Promise.all(promises);
    setTerminalOutput(prev => prev + `Saved ${promises.length} files\n`);
  }, [openFiles, unsavedFiles]);

  const createNewFile = useCallback(async () => {
    const fileName = `untitled-${Date.now()}.v`;
    const newFile = {
      path: fileName,
      name: fileName,
      content: `// New Verilog file\nmodule untitled();\n\nendmodule\n`
    };
    
    setOpenFiles(prev => [...prev, newFile]);
    setActiveFile(newFile);
    setUnsavedFiles(prev => new Set([...prev, fileName]));
  }, []);

  const addToRecentFiles = useCallback((file) => {
    setRecentFiles(prev => {
      const filtered = prev.filter(f => f.path !== file.path);
      const updated = [file, ...filtered].slice(0, 10); // Keep only 10 recent files
      localStorage.setItem('vlsiDroidRecentFiles', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateProblems = useCallback(async (filePath) => {
    if (!filePath || !window.electronAPI) return;
    
    try {
      // Get syntax errors from the file
      const result = await window.electronAPI.getErrors([filePath]);
      if (result.success) {
        const fileProblems = result.problems.map(problem => ({
          file: filePath,
          line: problem.line,
          column: problem.column,
          message: problem.message,
          severity: problem.severity || 'error',
          source: 'Verilog Compiler'
        }));
        
        setProblems(prev => [
          ...prev.filter(p => p.file !== filePath),
          ...fileProblems
        ]);
      }
    } catch (error) {
      console.error('Error checking problems:', error);
    }
  }, []);

  const handleCommand = useCallback((commandId) => {
    switch (commandId) {
      case 'file.new':
        createNewFile();
        break;
      case 'file.open':
        openWorkspace();
        break;
      case 'file.save':
        if (activeFile) {
          saveFile(activeFile.path, activeFile.content);
        }
        break;
      case 'file.saveAll':
        saveAllFiles();
        break;
      case 'file.close':
        if (activeFile) {
          closeFile(activeFile.path);
        }
        break;
      case 'edit.findInFiles':
        setSearchPanelOpen(true);
        break;
      case 'view.toggleSidebar':
        setSidebarVisible(!sidebarVisible);
        break;
      case 'view.toggleTerminal':
        setTerminalPanelOpen(!terminalPanelOpen);
        break;
      case 'view.zenMode':
        setZenMode(!zenMode);
        break;
      case 'view.toggleMinimap':
        setMiniMapEnabled(!miniMapEnabled);
        break;
      case 'view.toggleWordWrap':
        setWordWrapEnabled(!wordWrapEnabled);
        break;
      case 'verilog.compile':
        runSimulation();
        break;
      case 'ai.openChat':
        setAiPanelOpen(true);
        break;
      default:
        console.log('Unhandled command:', commandId);
    }
  }, [activeFile, sidebarVisible, terminalPanelOpen, zenMode, miniMapEnabled, wordWrapEnabled, searchPanelOpen]);
    const result = await window.electronAPI.openFolder();
    if (!result.canceled && result.filePaths.length > 0) {
      const folder = result.filePaths[0];
      setWorkspaceFolder(folder);
      localStorage.setItem('vlsiDroidWorkspace', folder);
    }
  };

  const openFile = async (filePath) => {
    if (!openFiles.find(f => f.path === filePath)) {
      const result = await window.electronAPI.readFile(filePath);
      if (result.success) {
        const file = {
          path: filePath,
          name: filePath.split('\\').pop(),
          content: result.content
        };
        setOpenFiles(prev => [...prev, file]);
        setActiveFile(file);
      }
    } else {
      setActiveFile(openFiles.find(f => f.path === filePath));
    }
  };

  const closeFile = (filePath) => {
    const newOpenFiles = openFiles.filter(f => f.path !== filePath);
    setOpenFiles(newOpenFiles);
    
    if (activeFile?.path === filePath) {
      setActiveFile(newOpenFiles.length > 0 ? newOpenFiles[0] : null);
    }
  };

  const saveFile = async (filePath, content) => {
    const result = await window.electronAPI.writeFile(filePath, content);
    if (result.success) {
      setOpenFiles(prev => 
        prev.map(f => f.path === filePath ? { ...f, content } : f)
      );
    }
    return result.success;
  };

  const runSimulation = async () => {
    if (!activeFile || !workspaceFolder) return;
    
    setIsSimulating(true);
    setTerminalOutput('Starting simulation...\n');
    
    try {
      // Save current file first
      await saveFile(activeFile.path, activeFile.content);
      
      // For MVP, assume the active file is the testbench and look for a module file
      const moduleName = activeFile.name.replace('_tb.v', '').replace('.v', '');
      const result = await window.electronAPI.runSimulation(
        workspaceFolder,
        moduleName,
        activeFile.name.replace('.v', '')
      );
      
      if (result.success) {
        setTerminalOutput(prev => prev + 'Compilation successful!\n' + result.compileOutput + '\nSimulation output:\n' + result.simOutput);
        if (result.vcdData) {
          setWaveformData(result.vcdData);
        }
      } else {
        setTerminalOutput(prev => prev + 'Error: ' + result.error + '\n');
      }
    } catch (error) {
      setTerminalOutput(prev => prev + 'Error: ' + error.message + '\n');
    }
    
    setIsSimulating(false);
  };

  return (
    <div className="h-screen flex flex-col bg-gray-900 text-white">
      {/* Toolbar */}
      <div className="bg-gray-800 border-b border-gray-700 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Zap className="w-6 h-6 text-blue-500" />
            <span className="font-bold text-lg">VLSI Droid</span>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={openWorkspace}
              className="flex items-center space-x-1 px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm"
            >
              <FolderOpen className="w-4 h-4" />
              <span>Open Workspace</span>
            </button>
            
            <button
              onClick={runSimulation}
              disabled={!activeFile || isSimulating}
              className="flex items-center space-x-1 px-3 py-1 bg-green-600 hover:bg-green-500 disabled:bg-gray-600 disabled:cursor-not-allowed rounded text-sm"
            >
              <Play className="w-4 h-4" />
              <span>{isSimulating ? 'Running...' : 'Run'}</span>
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
      <div className="flex-1 flex overflow-hidden">
        <Split
          sizes={[20, 80]}
          minSize={200}
          className="flex"
          resizerStyle={{
            background: '#374151',
            border: '1px solid #4b5563',
            width: '2px'
          }}
        >
          {/* Left Sidebar - File Tree */}
          <div className="bg-gray-800 border-r border-gray-700">
            <FileTree 
              workspaceFolder={workspaceFolder}
              onFileOpen={openFile}
              onFileCreate={() => {}} // TODO: Implement
            />
          </div>

          {/* Main Editor Area */}
          <Split
            direction="vertical"
            sizes={[70, 30]}
            className="flex flex-col"
            resizerStyle={{
              background: '#374151',
              border: '1px solid #4b5563',
              height: '2px'
            }}
          >
            {/* Top - Editor and AI Panel */}
            <Split
              sizes={aiPanelOpen ? [70, 30] : [100]}
              className="flex"
              resizerStyle={{
                background: '#374151',
                border: '1px solid #4b5563',
                width: '2px'
              }}
            >
              <div className="flex flex-col">
                {/* File Tabs */}
                {openFiles.length > 0 && (
                  <div className="bg-gray-800 border-b border-gray-700 flex">
                    {openFiles.map(file => (
                      <div
                        key={file.path}
                        className={`px-4 py-2 cursor-pointer border-r border-gray-700 flex items-center space-x-2 ${
                          activeFile?.path === file.path ? 'bg-gray-700' : 'bg-gray-800 hover:bg-gray-700'
                        }`}
                        onClick={() => setActiveFile(file)}
                      >
                        <span className="text-sm">{file.name}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            closeFile(file.path);
                          }}
                          className="text-gray-400 hover:text-white ml-2"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Editor */}
                <div className="flex-1">
                  <Editor
                    file={activeFile}
                    onFileChange={(content) => {
                      if (activeFile) {
                        setActiveFile({...activeFile, content});
                        setOpenFiles(prev => 
                          prev.map(f => f.path === activeFile.path ? {...f, content} : f)
                        );
                      }
                    }}
                    onSave={saveFile}
                  />
                </div>
              </div>

              {/* AI Panel */}
              {aiPanelOpen && (
                <div className="bg-gray-800 border-l border-gray-700">
                  <AIChat
                    activeFile={activeFile}
                    onCodeInsert={(code) => {
                      if (activeFile) {
                        const newContent = activeFile.content + '\n' + code;
                        setActiveFile({...activeFile, content: newContent});
                        setOpenFiles(prev => 
                          prev.map(f => f.path === activeFile.path ? {...f, content: newContent} : f)
                        );
                      }
                    }}
                  />
                </div>
              )}
            </Split>

            {/* Bottom - Terminal and Waveform */}
            <Split
              sizes={[50, 50]}
              className="flex"
              resizerStyle={{
                background: '#374151',
                border: '1px solid #4b5563',
                width: '2px'
              }}
            >
              <TerminalPane output={terminalOutput} />
              <WaveformViewer data={waveformData} />
            </Split>
          </Split>
        </Split>
      </div>
    </div>
  );
}

export default App;
