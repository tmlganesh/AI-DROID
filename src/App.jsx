import React, { useState, useEffect, useCallback, useRef } from 'react';
import Split from 'react-split';
import FileTree from './components/FileTree';
import Editor from './components/Editor';
import AIChat from './components/AIChat';
import TerminalPane from './components/TerminalPane';
import WaveformViewer from './components/WaveformViewer';
import StatusBar from './components/StatusBar';
import CommandPalette from './components/CommandPalette';
import QuickOpen from './components/QuickOpen';
import SearchPanel from './components/SearchPanel';
import ProblemsPanel from './components/ProblemsPanel';
import ProjectTemplates from './components/ProjectTemplates';
import { Play, Zap, MessageSquare, FolderOpen, Search, AlertTriangle, Terminal, Menu, X, Plus } from 'lucide-react';

function App() {
  // Core state
  const [workspaceFolder, setWorkspaceFolder] = useState(null);
  const [openFiles, setOpenFiles] = useState([]);
  const [activeFile, setActiveFile] = useState(null);
  const [terminalOutput, setTerminalOutput] = useState('Welcome to VLSI Droid - Professional VLSI Development Environment\n');
  const [waveformData, setWaveformData] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);
  
  // VLSI-specific state
  const [projectType, setProjectType] = useState('verilog'); // verilog, vhdl, systemverilog
  const [synthesisResults, setSynthesisResults] = useState(null);
  const [timingAnalysis, setTimingAnalysis] = useState(null);
  const [compilationErrors, setCompilationErrors] = useState([]);
  const [synthesisWarnings, setSynthesisWarnings] = useState([]);
  
  // UI state
  const [aiPanelOpen, setAiPanelOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [quickOpenOpen, setQuickOpenOpen] = useState(false);
  const [searchPanelOpen, setSearchPanelOpen] = useState(false);
  const [problemsPanelOpen, setProblemsPanelOpen] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [zenMode, setZenMode] = useState(false);
  const [outputPanelOpen, setOutputPanelOpen] = useState(true);
  const [waveformPanelOpen, setWaveformPanelOpen] = useState(false);
  const [timingPanelOpen, setTimingPanelOpen] = useState(false);
  const [projectTemplatesOpen, setProjectTemplatesOpen] = useState(false);
  
  // Editor state
  const [unsavedFiles, setUnsavedFiles] = useState(new Set());
  const [recentFiles, setRecentFiles] = useState([]);
  const [problems, setProblems] = useState([]);
  const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 });

  // Load saved preferences and setup event listeners
  useEffect(() => {
    const savedWorkspace = localStorage.getItem('vlsiDroidWorkspace');
    if (savedWorkspace) {
      setWorkspaceFolder(savedWorkspace);
    }
    
    const savedRecentFiles = localStorage.getItem('vlsiDroidRecentFiles');
    if (savedRecentFiles) {
      setRecentFiles(JSON.parse(savedRecentFiles));
    }

    // Setup custom event listeners
    const handleOpenProjectTemplates = () => setProjectTemplatesOpen(true);
    const handleOpenWorkspace = () => openWorkspace();

    window.addEventListener('openProjectTemplates', handleOpenProjectTemplates);
    window.addEventListener('openWorkspace', handleOpenWorkspace);

    return () => {
      window.removeEventListener('openProjectTemplates', handleOpenProjectTemplates);
      window.removeEventListener('openWorkspace', handleOpenWorkspace);
    };
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'P') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      } else if (e.ctrlKey && !e.shiftKey && e.key === 'p') {
        e.preventDefault();
        setQuickOpenOpen(true);
      } else if (e.ctrlKey && e.shiftKey && e.key === 'F') {
        e.preventDefault();
        setSearchPanelOpen(!searchPanelOpen);
      } else if (e.ctrlKey && e.key === 'b') {
        e.preventDefault();
        setSidebarVisible(!sidebarVisible);
      } else if (e.ctrlKey && e.key === '`') {
        e.preventDefault();
        setOutputPanelOpen(!outputPanelOpen);
      } else if (e.ctrlKey && e.key === 'n') {
        e.preventDefault();
        createNewFile();
      } else if (e.ctrlKey && e.shiftKey && e.key === 'N') {
        e.preventDefault();
        createTestbench();
      } else if (e.ctrlKey && e.key === 'w') {
        e.preventDefault();
        if (activeFile) closeFile(activeFile.path);
      } else if (e.ctrlKey && e.shiftKey && e.key === 'S') {
        e.preventDefault();
        saveAllFiles();
      } else if (e.key === 'F5') {
        e.preventDefault();
        runSimulation();
      } else if (e.key === 'F7') {
        e.preventDefault();
        compileVerilog();
      } else if (e.key === 'F9') {
        e.preventDefault();
        runSynthesis();
      } else if (e.ctrlKey && e.shiftKey && e.key === 'I') {
        e.preventDefault();
        formatActiveFile();
      } else if (e.key === 'F11') {
        e.preventDefault();
        setZenMode(!zenMode);
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [activeFile, searchPanelOpen, sidebarVisible, outputPanelOpen, zenMode]);

  // Helper functions
  const createNewFile = useCallback((type = 'verilog') => {
    const timestamp = Date.now();
    let fileName, content;
    
    switch (type) {
      case 'vhdl':
        fileName = `untitled-${timestamp}.vhd`;
        content = `-- New VHDL file
library IEEE;
use IEEE.STD_LOGIC_1164.ALL;

entity untitled is
    Port ( clk : in STD_LOGIC;
           reset : in STD_LOGIC;
           data_in : in STD_LOGIC_VECTOR (7 downto 0);
           data_out : out STD_LOGIC_VECTOR (7 downto 0));
end untitled;

architecture Behavioral of untitled is
begin
    process(clk, reset)
    begin
        if reset = '1' then
            data_out <= (others => '0');
        elsif rising_edge(clk) then
            data_out <= data_in;
        end if;
    end process;
end Behavioral;
`;
        break;
      case 'systemverilog':
        fileName = `untitled-${timestamp}.sv`;
        content = `// New SystemVerilog file
module untitled #(
    parameter WIDTH = 8
)(
    input  logic clk,
    input  logic reset,
    input  logic [WIDTH-1:0] data_in,
    output logic [WIDTH-1:0] data_out
);

    always_ff @(posedge clk or posedge reset) begin
        if (reset)
            data_out <= '0;
        else
            data_out <= data_in;
    end

endmodule
`;
        break;
      default: // verilog
        fileName = `untitled-${timestamp}.v`;
        content = `// New Verilog file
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

endmodule
`;
    }
    
    const newFile = { path: fileName, name: fileName, content };
    setOpenFiles(prev => [...prev, newFile]);
    setActiveFile(newFile);
    setUnsavedFiles(prev => new Set([...prev, fileName]));
  }, []);

  const createTestbench = useCallback(() => {
    if (!activeFile) return;
    
    const moduleName = activeFile.name.replace(/\.(v|sv|vhd)$/, '');
    const testbenchName = `${moduleName}_tb.v`;
    
    const content = `// Testbench for ${moduleName}
\`timescale 1ns / 1ps

module ${moduleName}_tb;

    // Inputs
    reg clk;
    reg reset;
    reg [7:0] data_in;
    
    // Outputs
    wire [7:0] data_out;
    
    // Instantiate the Unit Under Test (UUT)
    ${moduleName} uut (
        .clk(clk),
        .reset(reset),
        .data_in(data_in),
        .data_out(data_out)
    );
    
    // Clock generation
    initial begin
        clk = 0;
        forever #5 clk = ~clk;
    end
    
    // Test stimulus
    initial begin
        // Initialize Inputs
        reset = 1;
        data_in = 0;
        
        // Wait 100 ns for global reset to finish
        #100;
        reset = 0;
        
        // Test cases
        #10 data_in = 8'hAA;
        #10 data_in = 8'h55;
        #10 data_in = 8'hFF;
        #10 data_in = 8'h00;
        
        // Finish simulation
        #50 $finish;
    end
    
    // Monitor
    initial begin
        $monitor("Time=%0t clk=%b reset=%b data_in=%h data_out=%h", 
                 $time, clk, reset, data_in, data_out);
    end
    
    // VCD dump for waveform viewing
    initial begin
        $dumpfile("${moduleName}_tb.vcd");
        $dumpvars(0, ${moduleName}_tb);
    end

endmodule
`;

    const newFile = { path: testbenchName, name: testbenchName, content };
    setOpenFiles(prev => [...prev, newFile]);
    setActiveFile(newFile);
    setUnsavedFiles(prev => new Set([...prev, testbenchName]));
  }, [activeFile]);

  const saveAllFiles = useCallback(async () => {
    for (const filePath of unsavedFiles) {
      const file = openFiles.find(f => f.path === filePath);
      if (file) {
        await saveFile(file.path, file.content);
      }
    }
  }, [openFiles, unsavedFiles]);

  const compileVerilog = useCallback(async () => {
    if (!activeFile || !workspaceFolder) return;
    
    setTerminalOutput(prev => prev + '\n=== Compilation Started ===\n');
    
    try {
      await saveFile(activeFile.path, activeFile.content);
      
      const result = await window.electronAPI.compileVerilog(
        workspaceFolder,
        activeFile.path
      );
      
      if (result.success) {
        setTerminalOutput(prev => prev + 'Compilation successful!\n' + result.output);
        setCompilationErrors([]);
      } else {
        setTerminalOutput(prev => prev + 'Compilation failed:\n' + result.error);
        setCompilationErrors(result.errors || []);
        setProblems(result.errors || []);
      }
    } catch (error) {
      setTerminalOutput(prev => prev + 'Error: ' + error.message + '\n');
    }
  }, [activeFile, workspaceFolder]);

  const runSynthesis = useCallback(async () => {
    if (!activeFile || !workspaceFolder) return;
    
    setTerminalOutput(prev => prev + '\n=== Synthesis Started ===\n');
    
    try {
      const result = await window.electronAPI.runSynthesis(
        workspaceFolder,
        activeFile.path
      );
      
      if (result.success) {
        setTerminalOutput(prev => prev + 'Synthesis completed!\n' + result.output);
        setSynthesisResults(result.results);
        setSynthesisWarnings(result.warnings || []);
      } else {
        setTerminalOutput(prev => prev + 'Synthesis failed:\n' + result.error);
      }
    } catch (error) {
      setTerminalOutput(prev => prev + 'Synthesis error: ' + error.message + '\n');
    }
  }, [activeFile, workspaceFolder]);

  const runTimingAnalysis = useCallback(async () => {
    if (!activeFile || !workspaceFolder) return;
    
    setTerminalOutput(prev => prev + '\n=== Timing Analysis Started ===\n');
    
    try {
      const result = await window.electronAPI.runTimingAnalysis(
        workspaceFolder,
        activeFile.path
      );
      
      if (result.success) {
        setTerminalOutput(prev => prev + 'Timing analysis completed!\n' + result.output);
        setTimingAnalysis(result.timing);
        setTimingPanelOpen(true);
      } else {
        setTerminalOutput(prev => prev + 'Timing analysis failed:\n' + result.error);
      }
    } catch (error) {
      setTerminalOutput(prev => prev + 'Timing analysis error: ' + error.message + '\n');
    }
  }, [activeFile, workspaceFolder]);

  const formatActiveFile = useCallback(() => {
    if (!activeFile) return;
    
    // Basic Verilog formatting
    let formatted = activeFile.content
      .replace(/\s*\(\s*/g, '(')
      .replace(/\s*\)\s*/g, ') ')
      .replace(/\s*,\s*/g, ', ')
      .replace(/\s*;\s*/g, ';\n')
      .replace(/\bbegin\b/g, 'begin\n')
      .replace(/\bend\b/g, '\nend')
      .replace(/\bendmodule\b/g, '\nendmodule');
    
    setActiveFile({ ...activeFile, content: formatted });
    setOpenFiles(prev => 
      prev.map(f => f.path === activeFile.path ? { ...f, content: formatted } : f)
    );
    setUnsavedFiles(prev => new Set([...prev, activeFile.path]));
  }, [activeFile]);

  const generateTestbench = useCallback(async () => {
    if (!activeFile) return;
    
    try {
      const result = await window.electronAPI.generateAITestbench(activeFile.content);
      if (result.success) {
        const testbenchName = `${activeFile.name.replace(/\.(v|sv)$/, '')}_tb.v`;
        const newFile = { path: testbenchName, name: testbenchName, content: result.testbench };
        setOpenFiles(prev => [...prev, newFile]);
        setActiveFile(newFile);
        setUnsavedFiles(prev => new Set([...prev, testbenchName]));
      }
    } catch (error) {
      setTerminalOutput(prev => prev + 'AI testbench generation error: ' + error.message + '\n');
    }
  }, [activeFile]);

  const optimizeCode = useCallback(async () => {
    if (!activeFile) return;
    
    try {
      const result = await window.electronAPI.optimizeAICode(activeFile.content);
      if (result.success) {
        setActiveFile({ ...activeFile, content: result.optimized });
        setOpenFiles(prev => 
          prev.map(f => f.path === activeFile.path ? { ...f, content: result.optimized } : f)
        );
        setUnsavedFiles(prev => new Set([...prev, activeFile.path]));
      }
    } catch (error) {
      setTerminalOutput(prev => prev + 'AI code optimization error: ' + error.message + '\n');
    }
  }, [activeFile]);

  const createProjectFromTemplate = useCallback(async (projectName, template) => {
    try {
      // Create project directory
      const basePath = workspaceFolder || 'C:\\Users\\thega\\Downloads\\VLSI Droid\\projects';
      const projectPath = `${basePath}\\${projectName}`;
      await window.electronAPI.mkdir(projectPath);
      
      // Create files from template
      for (const [filename, content] of Object.entries(template.files)) {
        const filePath = `${projectPath}\\${filename}`;
        await window.electronAPI.writeFile(filePath, content);
      }
      
      // Set workspace to the new project
      setWorkspaceFolder(projectPath);
      localStorage.setItem('vlsiDroidWorkspace', projectPath);
      
      // Open the main file
      const mainFile = Object.keys(template.files)[0];
      const mainFilePath = `${projectPath}\\${mainFile}`;
      await openFile(mainFilePath);
      
      setTerminalOutput(prev => prev + `\n=== Project "${projectName}" created successfully ===\n`);
      setTerminalOutput(prev => prev + `Template: ${template.name}\n`);
      setTerminalOutput(prev => prev + `Location: ${projectPath}\n`);
      setTerminalOutput(prev => prev + `Files created: ${Object.keys(template.files).join(', ')}\n\n`);
      
    } catch (error) {
      setTerminalOutput(prev => prev + `Error creating project: ${error.message}\n`);
    }
  }, [workspaceFolder]);

  const handleCommand = useCallback((commandId) => {
    switch (commandId) {
      case 'file.newProject':
        setProjectTemplatesOpen(true);
        break;
      case 'file.newVerilog':
        createNewFile('verilog');
        break;
      case 'file.newVHDL':
        createNewFile('vhdl');
        break;
      case 'file.newSystemVerilog':
        createNewFile('systemverilog');
        break;
      case 'file.newTestbench':
        createTestbench();
        break;
      case 'file.open':
        openWorkspace();
        break;
      case 'file.save':
        if (activeFile) saveFile(activeFile.path, activeFile.content);
        break;
      case 'file.saveAll':
        saveAllFiles();
        break;
      case 'file.close':
        if (activeFile) closeFile(activeFile.path);
        break;
      case 'edit.findInFiles':
        setSearchPanelOpen(true);
        break;
      case 'view.toggleSidebar':
        setSidebarVisible(!sidebarVisible);
        break;
      case 'view.toggleOutput':
        setOutputPanelOpen(!outputPanelOpen);
        break;
      case 'view.toggleWaveform':
        setWaveformPanelOpen(!waveformPanelOpen);
        break;
      case 'view.toggleTiming':
        setTimingPanelOpen(!timingPanelOpen);
        break;
      case 'view.zenMode':
        setZenMode(!zenMode);
        break;
      case 'verilog.compile':
        compileVerilog();
        break;
      case 'verilog.simulate':
        runSimulation();
        break;
      case 'verilog.synthesize':
        runSynthesis();
        break;
      case 'verilog.timingAnalysis':
        runTimingAnalysis();
        break;
      case 'tools.formatDocument':
        formatActiveFile();
        break;
      case 'ai.openChat':
        setAiPanelOpen(true);
        break;
      case 'ai.generateTestbench':
        generateTestbench();
        break;
      case 'ai.optimizeCode':
        optimizeCode();
        break;
      default:
        console.log('Unhandled command:', commandId);
    }
  }, [activeFile, sidebarVisible, zenMode, outputPanelOpen, waveformPanelOpen, timingPanelOpen]);

  const openWorkspace = async () => {
    const result = await window.electronAPI.openFolder();
    if (!result.canceled && result.filePaths.length > 0) {
      const folder = result.filePaths[0];
      setWorkspaceFolder(folder);
      localStorage.setItem('vlsiDroidWorkspace', folder);
    }
  };

  const openFile = async (filePath, lineNumber = null) => {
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
        
        // Add to recent files
        const recent = { ...file };
        setRecentFiles(prev => {
          const filtered = prev.filter(f => f.path !== filePath);
          const updated = [recent, ...filtered].slice(0, 10);
          localStorage.setItem('vlsiDroidRecentFiles', JSON.stringify(updated));
          return updated;
        });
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
    
    setUnsavedFiles(prev => {
      const newSet = new Set(prev);
      newSet.delete(filePath);
      return newSet;
    });
  };

  const saveFile = async (filePath, content) => {
    const result = await window.electronAPI.writeFile(filePath, content);
    if (result.success) {
      setOpenFiles(prev => 
        prev.map(f => f.path === filePath ? { ...f, content } : f)
      );
      setUnsavedFiles(prev => {
        const newSet = new Set(prev);
        newSet.delete(filePath);
        return newSet;
      });
    }
    return result.success;
  };

  const runSimulation = async () => {
    if (!activeFile || !workspaceFolder) return;
    
    setIsSimulating(true);
    setTerminalOutput('Starting simulation...\n');
    
    try {
      await saveFile(activeFile.path, activeFile.content);
      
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

  // Calculate layout based on zen mode and panel states
  const getMainLayout = () => {
    if (zenMode) {
      return { sidebarWidth: 0, showPanels: false };
    }
    
    const sidebarWidth = sidebarVisible ? (searchPanelOpen || problemsPanelOpen ? 600 : 250) : 0;
    return { sidebarWidth, showPanels: true };
  };

  const { sidebarWidth, showPanels } = getMainLayout();

  return (
    <div className="h-screen flex flex-col bg-gray-900 text-white overflow-hidden">
      {/* Command Palette */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onCommand={handleCommand}
      />

      {/* Quick Open */}
      <QuickOpen
        isOpen={quickOpenOpen}
        onClose={() => setQuickOpenOpen(false)}
        onOpenFile={openFile}
        workspaceFolder={workspaceFolder}
        recentFiles={recentFiles}
      />

      {/* Project Templates */}
      <ProjectTemplates
        isOpen={projectTemplatesOpen}
        onClose={() => setProjectTemplatesOpen(false)}
        onCreateProject={createProjectFromTemplate}
      />

      {/* Toolbar */}
      {!zenMode && (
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
                onClick={() => setProjectTemplatesOpen(true)}
                className="flex items-center space-x-1 px-3 py-1 bg-green-700 hover:bg-green-600 rounded text-sm"
              >
                <Plus className="w-4 h-4" />
                <span>New Project</span>
              </button>

              <div className="h-6 w-px bg-gray-600"></div>
              
              <button
                onClick={() => createNewFile('verilog')}
                className="flex items-center space-x-1 px-2 py-1 hover:bg-gray-700 rounded text-xs"
                title="New Verilog File"
              >
                <span>📄</span>
                <span>Verilog</span>
              </button>
              
              <button
                onClick={() => createNewFile('vhdl')}
                className="flex items-center space-x-1 px-2 py-1 hover:bg-gray-700 rounded text-xs"
                title="New VHDL File"
              >
                <span>📄</span>
                <span>VHDL</span>
              </button>
              
              <button
                onClick={createTestbench}
                className="flex items-center space-x-1 px-2 py-1 hover:bg-gray-700 rounded text-xs"
                title="Generate Testbench"
              >
                <span>🧪</span>
                <span>TB</span>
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
                disabled={!activeFile || isSimulating}
                className="flex items-center space-x-1 px-3 py-1 bg-green-600 hover:bg-green-500 disabled:bg-gray-600 disabled:cursor-not-allowed rounded text-sm"
                title="Simulate (F5)"
              >
                <Play className="w-4 h-4" />
                <span>{isSimulating ? 'Running...' : 'Simulate'}</span>
              </button>
              
              <button
                onClick={runSynthesis}
                disabled={!activeFile}
                className="flex items-center space-x-1 px-3 py-1 bg-purple-600 hover:bg-purple-500 disabled:bg-gray-600 disabled:cursor-not-allowed rounded text-sm"
                title="Synthesize (F9)"
              >
                <span>⚙️</span>
                <span>Synthesize</span>
              </button>

              <div className="h-6 w-px bg-gray-600"></div>
              
              <button
                onClick={() => setSearchPanelOpen(!searchPanelOpen)}
                className={`p-2 rounded ${searchPanelOpen ? 'bg-blue-600' : 'hover:bg-gray-700'}`}
                title="Search (Ctrl+Shift+F)"
              >
                <Search className="w-4 h-4" />
              </button>
              
              <button
                onClick={() => setProblemsPanelOpen(!problemsPanelOpen)}
                className={`flex items-center space-x-1 p-2 rounded ${problemsPanelOpen ? 'bg-blue-600' : 'hover:bg-gray-700'}`}
                title="Problems"
              >
                <AlertTriangle className="w-4 h-4" />
                {problems.length > 0 && (
                  <span className="text-xs bg-red-500 text-white rounded-full px-1 min-w-[16px] text-center">
                    {problems.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setOutputPanelOpen(!outputPanelOpen)}
                className={`p-2 rounded ${outputPanelOpen ? 'bg-blue-600' : 'hover:bg-gray-700'}`}
                title="Output Panel"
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
      )}

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        {sidebarWidth > 0 && (
          <div className="flex bg-gray-800 border-r border-gray-700" style={{ width: sidebarWidth }}>
            {searchPanelOpen && (
              <SearchPanel
                isOpen={searchPanelOpen}
                onClose={() => setSearchPanelOpen(false)}
                workspaceFolder={workspaceFolder}
                onOpenFile={openFile}
              />
            )}
            
            {problemsPanelOpen && (
              <ProblemsPanel
                isOpen={problemsPanelOpen}
                onClose={() => setProblemsPanelOpen(false)}
                problems={problems}
                onGoToProblem={(problem) => openFile(problem.file, problem.line)}
              />
            )}
            
            {!searchPanelOpen && !problemsPanelOpen && (
              <div className="flex-1">
                <FileTree 
                  workspaceFolder={workspaceFolder}
                  onFileOpen={openFile}
                  onFileCreate={createNewFile}
                />
              </div>
            )}
          </div>
        )}

        {/* Editor Area */}
        <div className="flex-1 flex flex-col">
          <Split
            direction="vertical"
            sizes={[70, 30]}
            className="flex-1"
          >
            {/* Top - Editor and AI Panel */}
            <Split
              sizes={aiPanelOpen ? [70, 30] : [100]}
              className="flex"
            >
              <div className="flex flex-col">
                {/* File Tabs */}
                {openFiles.length > 0 && !zenMode && (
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
                  <Editor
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
                        setUnsavedFiles(prev => new Set([...prev, activeFile.path]));
                      }
                    }}
                  />
                </div>
              )}
            </Split>

            {/* Bottom - Output Panels */}
            {showPanels && outputPanelOpen && (
              <div className="bg-gray-800 border-t border-gray-700 flex flex-col">
                {/* Bottom Panel Tabs */}
                <div className="bg-gray-800 border-b border-gray-700 flex items-center space-x-1 px-2 py-1 text-sm">
                  <button
                    onClick={() => setWaveformPanelOpen(false)}
                    className={`px-3 py-1 rounded ${!waveformPanelOpen ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'}`}
                  >
                    📝 Output
                  </button>
                  <button
                    onClick={() => setWaveformPanelOpen(true)}
                    className={`px-3 py-1 rounded ${waveformPanelOpen ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'}`}
                  >
                    📊 Waveform
                  </button>
                  {timingAnalysis && (
                    <button
                      onClick={() => setTimingPanelOpen(!timingPanelOpen)}
                      className={`px-3 py-1 rounded ${timingPanelOpen ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'}`}
                    >
                      ⏱️ Timing
                    </button>
                  )}
                  {synthesisResults && (
                    <button className="px-3 py-1 rounded text-gray-400 hover:text-white">
                      🔧 Synthesis
                    </button>
                  )}
                  <div className="flex-1"></div>
                  <button
                    onClick={() => setOutputPanelOpen(false)}
                    className="p-1 text-gray-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Panel Content */}
                <div className="flex-1 min-h-0">
                  {!waveformPanelOpen ? (
                    <TerminalPane 
                      output={terminalOutput} 
                      problems={problems}
                      synthesisResults={synthesisResults}
                      timingAnalysis={timingAnalysis}
                    />
                  ) : (
                    <WaveformViewer data={waveformData} />
                  )}
                </div>
              </div>
            )}
          </Split>
        </div>
      </div>

      {/* Status Bar */}
      {!zenMode && (
        <StatusBar
          activeFile={activeFile}
          problems={problems}
          isSimulating={isSimulating}
          currentLine={cursorPosition.line}
          currentColumn={cursorPosition.column}
          projectType={projectType}
          synthesisResults={synthesisResults}
          compilationErrors={compilationErrors}
          workspaceFolder={workspaceFolder}
        />
      )}
    </div>
  );
}

export default App;
