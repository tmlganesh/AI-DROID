const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // File system operations
  readFile: (filePath) => ipcRenderer.invoke('fs:readFile', filePath),
  writeFile: (filePath, content) => ipcRenderer.invoke('fs:writeFile', filePath, content),
  readDir: (dirPath) => ipcRenderer.invoke('fs:readDir', dirPath),
  exists: (filePath) => ipcRenderer.invoke('fs:exists', filePath),
  mkdir: (dirPath) => ipcRenderer.invoke('fs:mkdir', dirPath),
  
  // Dialog operations
  openFolder: () => ipcRenderer.invoke('dialog:openFolder'),
  saveFile: (options) => ipcRenderer.invoke('dialog:saveFile', options),
  
  // AI operations
  aiChat: (messages) => ipcRenderer.invoke('ai:chat', messages),
  aiComplete: (prompt, context) => ipcRenderer.invoke('ai:complete', prompt, context),
  generateAITestbench: (verilogCode) => ipcRenderer.invoke('generate-ai-testbench', verilogCode),
  optimizeAICode: (verilogCode) => ipcRenderer.invoke('optimize-ai-code', verilogCode),
  
  // VLSI Development operations
  compileVerilog: (workspaceFolder, filePath) => ipcRenderer.invoke('compile-verilog', workspaceFolder, filePath),
  runSynthesis: (workspaceFolder, filePath) => ipcRenderer.invoke('run-synthesis', workspaceFolder, filePath),
  runTimingAnalysis: (workspaceFolder, filePath) => ipcRenderer.invoke('run-timing-analysis', workspaceFolder, filePath),
  
  // Simulation operations
  runSimulation: (projectPath, topModule, testbench) => 
    ipcRenderer.invoke('sim:run', projectPath, topModule, testbench),
  
  // Utility functions
  getAppPath: (name) => ipcRenderer.invoke('app:getPath', name),
  openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url)
});
