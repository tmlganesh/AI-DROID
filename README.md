# VLSI Droid - Professional VLSI Development Environment

![VLSI Droid](https://img.shields.io/badge/VLSI-Droid-blue?style=for-the-badge&logo=electron)
![Version](https://img.shields.io/badge/version-1.0.0-green?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-orange?style=for-the-badge)

VLSI Droid is a comprehensive, VS Code-like Integrated Development Environment specifically designed for VLSI (Very Large Scale Integration) development. It provides professional-grade tools for Verilog, VHDL, and SystemVerilog development with AI-powered assistance.

## 🚀 Key Features

### 🏗️ Professional Development Environment
- **Monaco Editor**: Full VS Code editor with advanced features
- **Multi-language Support**: Verilog, SystemVerilog, VHDL
- **Project Templates**: Quick start with industry-standard designs
- **Intelligent Code Completion**: Context-aware suggestions
- **Real-time Error Detection**: Instant feedback on syntax errors

### 🔧 Integrated VLSI Tools
- **Compilation**: Icarus Verilog integration with error reporting
- **Simulation**: Full testbench simulation with VCD generation  
- **Synthesis**: Yosys integration for gate-level synthesis
- **Timing Analysis**: Static timing analysis with critical paths
- **Waveform Viewer**: Interactive VCD waveform analysis

### 🤖 AI-Powered Assistance
- **AI Chat Assistant**: GPT-4o-mini for code help and debugging
- **Testbench Generation**: Automatic testbench creation
- **Code Optimization**: AI-powered performance improvements
- **Design Reviews**: Intelligent code analysis and suggestions

### 🎨 Modern Interface
- **VS Code-like UI**: Familiar and intuitive interface
- **Command Palette**: Quick access to all features (Ctrl+Shift+P)
- **Multi-panel Layout**: Customizable workspace organization
- **Dark Theme**: Eye-friendly development environment

## Prerequisites

### Install Icarus Verilog

1. **Download Icarus Verilog for Windows**:
   - Visit: http://bleyer.org/icarus/
   - Download the latest Windows installer
   - Run the installer and follow the setup wizard

2. **Add to PATH**:
   - The installer should automatically add Icarus to your PATH
   - Verify by opening Command Prompt and running: `iverilog -V`
   - If not found, manually add the installation directory (usually `C:\iverilog\bin`) to your system PATH

### Set up OpenAI API

1. Get an API key from OpenAI: https://platform.openai.com/api-keys
2. Set the environment variable:
   ```powershell
   $env:OPENAI_API_KEY="your-api-key-here"
   ```
   Or add it permanently to your system environment variables.

## Installation & Development

### Install Dependencies
```powershell
npm install
```

### Development Mode
```powershell
npm run dev
```
This will start both the Vite dev server and Electron in development mode with hot reload.

### Build for Production
```powershell
npm run build
npm run build:win
```
This creates a Windows executable in the `dist-electron` folder.

## Usage

### Basic Workflow

1. **Open Workspace**: Click "Open Workspace" to select your Verilog project folder
2. **Edit Code**: Use the Monaco editor with Verilog syntax highlighting and AI completions
3. **AI Assistant**: Toggle the AI panel to get help with code generation and debugging
4. **Run Simulation**: Click "Run" to compile and simulate with Icarus Verilog
5. **View Waveforms**: VCD output is automatically parsed and displayed in the waveform viewer

### File Structure

Your Verilog projects should follow this structure:
```
my_project/
├── module_name.v        # Your main module
├── module_name_tb.v     # Testbench (should include $dumpfile and $dumpvars)
└── other_files.v        # Additional modules
```

### Testbench Requirements

For proper waveform generation, your testbench should include:
```verilog
initial begin
    $dumpfile("dump.vcd");
    $dumpvars(0, module_name_tb);
    // Your test stimulus here
    #100 $finish;
end
```

## AI Features

### Code Completion
- Type in the editor and get AI-powered Verilog completions
- Context-aware suggestions based on your current code

### AI Chat
- Generate new modules with specifications
- Create comprehensive testbenches
- Debug and optimize existing code
- Get explanations for complex Verilog constructs

### Quick Actions
- **Testbench**: Generate a testbench for the current module
- **New Module**: Create a new Verilog module from scratch
- **Explain**: Get detailed explanations and suggestions

## Keyboard Shortcuts

- `Ctrl+S`: Save current file
- `Ctrl+O`: Open workspace
- `F5`: Run simulation
- `Ctrl+Shift+P`: Command palette (Monaco Editor)
- `Ctrl+/`: Toggle line comment
- `Ctrl+F`: Find in file
- `Ctrl+H`: Find and replace

## Architecture

### Security Model
- **Main Process**: Handles file system, AI API calls, and simulation
- **Preload Script**: Secure IPC bridge with context isolation
- **Renderer Process**: React UI with no direct Node.js access

### Technologies
- **Electron**: Cross-platform desktop app framework
- **React**: UI framework
- **Vite**: Fast build tool and dev server
- **Monaco Editor**: VS Code's editor
- **TailwindCSS**: Utility-first CSS framework
- **OpenAI API**: AI code generation and chat
- **Icarus Verilog**: Open-source Verilog simulator

## Troubleshooting

### Simulation Issues
- Ensure Icarus Verilog is installed and in PATH
- Check that your testbench includes proper VCD dumping
- Verify file naming conventions (module_name.v and module_name_tb.v)

### AI Features Not Working
- Check that OPENAI_API_KEY environment variable is set
- Verify your OpenAI account has sufficient credits
- Check console for API errors

### Build Issues
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Update Electron: `npm update electron`

## Extending the IDE

The codebase is modular and extensible:

- **Add new file types**: Extend the Monaco editor configuration
- **New AI features**: Add handlers in the main process and UI in components
- **Additional simulators**: Extend the simulation runner
- **Custom themes**: Modify TailwindCSS configuration

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and test thoroughly
4. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For issues and feature requests, please visit the GitHub repository.
