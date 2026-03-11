const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs').promises;
const { spawn } = require('child_process');
const OpenAI = require('openai');

// Initialize OpenAI client (use environment variable for API key)
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'your-api-key-here'
});

let mainWindow;
let isDev = process.env.NODE_ENV === 'development' || process.env.DEV === 'true' || !app.isPackaged;

console.log('Development mode:', isDev);
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('isPackaged:', app.isPackaged);

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: false // Allow loading local resources in dev
    },
    icon: path.join(__dirname, 'public/icon.png'),
    show: false,
    titleBarStyle: 'default',
    frame: true
  });

  // Force development mode for now
  const devUrl = 'http://localhost:5173';
  
  console.log('Loading URL:', devUrl);
  
  mainWindow.loadURL(devUrl).catch(err => {
    console.error('Failed to load URL:', err);
    // Fallback: try to load a simple HTML page
    mainWindow.loadFile(path.join(__dirname, 'public/index.html')).catch(fallbackErr => {
      console.error('Fallback also failed:', fallbackErr);
    });
  });
  
  // Always open dev tools in development
  mainWindow.webContents.openDevTools();

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC Handlers for VLSI development
ipcMain.handle('compile-verilog', async (event, workspaceFolder, filePath) => {
  return new Promise((resolve) => {
    const iverilog = spawn('iverilog', ['-o', 'a.out', filePath], {
      cwd: workspaceFolder,
      shell: true
    });

    let output = '';
    let errors = [];

    iverilog.stdout.on('data', (data) => {
      output += data.toString();
    });

    iverilog.stderr.on('data', (data) => {
      const error = data.toString();
      output += error;
      
      // Parse compilation errors
      const lines = error.split('\n');
      lines.forEach(line => {
        const match = line.match(/(.+):(\d+):\s*(.+)/);
        if (match) {
          errors.push({
            file: match[1],
            line: parseInt(match[2]),
            message: match[3],
            severity: 'error'
          });
        }
      });
    });

    iverilog.on('close', (code) => {
      resolve({
        success: code === 0,
        output: output,
        errors: errors
      });
    });

    iverilog.on('error', (err) => {
      resolve({
        success: false,
        error: `Compilation failed: ${err.message}`,
        errors: []
      });
    });
  });
});

ipcMain.handle('run-synthesis', async (event, workspaceFolder, filePath) => {
  return new Promise((resolve) => {
    // Using Yosys for synthesis (if available)
    const yosys = spawn('yosys', ['-p', `read_verilog ${filePath}; synth; write_json output.json`], {
      cwd: workspaceFolder,
      shell: true
    });

    let output = '';
    let warnings = [];

    yosys.stdout.on('data', (data) => {
      output += data.toString();
    });

    yosys.stderr.on('data', (data) => {
      const warning = data.toString();
      output += warning;
      
      // Parse synthesis warnings
      if (warning.includes('Warning')) {
        warnings.push({
          message: warning.trim(),
          severity: 'warning'
        });
      }
    });

    yosys.on('close', (code) => {
      resolve({
        success: code === 0,
        output: output,
        warnings: warnings,
        results: code === 0 ? { synthesized: true, gates: 'N/A', area: 'N/A' } : null
      });
    });

    yosys.on('error', (err) => {
      resolve({
        success: false,
        error: `Synthesis tool not found. Please install Yosys: ${err.message}`
      });
    });
  });
});

ipcMain.handle('run-timing-analysis', async (event, workspaceFolder, filePath) => {
  return new Promise((resolve) => {
    // Simulate timing analysis (would use real tools like STA in production)
    setTimeout(() => {
      resolve({
        success: true,
        output: 'Timing analysis completed successfully.\n',
        timing: {
          clockFrequency: '100 MHz',
          setupTime: '2.5 ns',
          holdTime: '0.5 ns',
          propagationDelay: '1.2 ns',
          criticalPath: 'input -> logic -> output',
          slack: '0.8 ns'
        }
      });
    }, 1000);
  });
});

ipcMain.handle('generate-ai-testbench', async (event, verilogCode) => {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a VLSI design expert. Generate a comprehensive Verilog testbench for the given module. Include clock generation, reset sequence, test vectors, and VCD dump.'
        },
        {
          role: 'user',
          content: `Generate a testbench for this Verilog module:\n\n${verilogCode}`
        }
      ],
      max_tokens: 2000,
      temperature: 0.3
    });

    return {
      success: true,
      testbench: response.choices[0].message.content
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
});

ipcMain.handle('optimize-ai-code', async (event, verilogCode) => {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a VLSI design expert. Optimize the given Verilog code for better performance, area, and power consumption. Maintain functionality while improving the design.'
        },
        {
          role: 'user',
          content: `Optimize this Verilog code:\n\n${verilogCode}`
        }
      ],
      max_tokens: 2000,
      temperature: 0.3
    });

    return {
      success: true,
      optimized: response.choices[0].message.content
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
});

// File system operations
ipcMain.handle('fs:readFile', async (event, filePath) => {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    return { success: true, content };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('fs:writeFile', async (event, filePath, content) => {
  try {
    await fs.writeFile(filePath, content, 'utf-8');
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('fs:readDir', async (event, dirPath) => {
  try {
    const items = await fs.readdir(dirPath, { withFileTypes: true });
    const result = items.map(item => ({
      name: item.name,
      isDirectory: item.isDirectory(),
      path: path.join(dirPath, item.name)
    }));
    return { success: true, items: result };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('fs:exists', async (event, filePath) => {
  try {
    await fs.access(filePath);
    return { success: true, exists: true };
  } catch (error) {
    return { success: true, exists: false };
  }
});

ipcMain.handle('fs:mkdir', async (event, dirPath) => {
  try {
    await fs.mkdir(dirPath, { recursive: true });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Dialog operations
ipcMain.handle('dialog:openFolder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  });
  return result;
});

ipcMain.handle('dialog:saveFile', async (event, options) => {
  const result = await dialog.showSaveDialog(mainWindow, options);
  return result;
});

// AI operations
ipcMain.handle('ai:chat', async (event, messages) => {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: messages,
      max_tokens: 2000,
      temperature: 0.7
    });
    
    return {
      success: true,
      response: completion.choices[0].message.content
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
});

ipcMain.handle('ai:complete', async (event, prompt, context) => {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a Verilog code completion assistant. Provide only the code completion, no explanations.'
        },
        {
          role: 'user',
          content: `Complete this Verilog code:\n\nContext:\n${context}\n\nComplete: ${prompt}`
        }
      ],
      max_tokens: 150,
      temperature: 0.3
    });
    
    return {
      success: true,
      completion: completion.choices[0].message.content
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
});

// Simulation operations
ipcMain.handle('sim:run', async (event, projectPath, topModule, testbench) => {
  try {
    const tempDir = path.join(projectPath, '.temp');
    await fs.mkdir(tempDir, { recursive: true });
    
    const topModulePath = path.join(tempDir, `${topModule}.v`);
    const testbenchPath = path.join(tempDir, `${testbench}.v`);
    const outputPath = path.join(tempDir, 'simulation');
    
    // Run iverilog
    const iverilogProcess = spawn('iverilog', [
      '-o', outputPath,
      topModulePath,
      testbenchPath
    ]);
    
    let compileOutput = '';
    let compileError = '';
    
    iverilogProcess.stdout.on('data', (data) => {
      compileOutput += data.toString();
    });
    
    iverilogProcess.stderr.on('data', (data) => {
      compileError += data.toString();
    });
    
    await new Promise((resolve, reject) => {
      iverilogProcess.on('close', (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`Compilation failed with code ${code}: ${compileError}`));
        }
      });
    });
    
    // Run vvp
    const vvpProcess = spawn('vvp', [outputPath]);
    let simOutput = '';
    let simError = '';
    
    vvpProcess.stdout.on('data', (data) => {
      simOutput += data.toString();
    });
    
    vvpProcess.stderr.on('data', (data) => {
      simError += data.toString();
    });
    
    await new Promise((resolve, reject) => {
      vvpProcess.on('close', (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`Simulation failed with code ${code}: ${simError}`));
        }
      });
    });
    
    // Read VCD file if it exists
    const vcdPath = path.join(tempDir, 'dump.vcd');
    let vcdData = null;
    
    try {
      vcdData = await fs.readFile(vcdPath, 'utf-8');
    } catch (error) {
      // VCD file might not exist
    }
    
    return {
      success: true,
      compileOutput,
      simOutput,
      vcdData,
      tempDir
    };
    
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
});

// Utility functions
ipcMain.handle('app:getPath', async (event, name) => {
  return app.getPath(name);
});

ipcMain.handle('shell:openExternal', async (event, url) => {
  return shell.openExternal(url);
});
