import React, { useState, useRef, useCallback, useEffect } from 'react';
import { ChevronRight, ChevronDown, File, Folder, FolderOpen, Plus, Download, Search } from 'lucide-react';

function WorkingFileTree({ workspaceFolder, onFileOpen, onFileCreate }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Sample VLSI project structure
  const [projectFiles] = useState([
    {
      name: 'src',
      type: 'folder',
      expanded: true,
      children: [
        { name: 'alu.v', type: 'file', content: `// Arithmetic Logic Unit
module alu(
    input [3:0] a, b,
    input [2:0] op,
    output reg [3:0] result,
    output reg zero
);
    always @(*) begin
        case(op)
            3'b000: result = a + b;
            3'b001: result = a - b;
            3'b010: result = a & b;
            3'b011: result = a | b;
            3'b100: result = a ^ b;
            default: result = 4'b0000;
        endcase
        zero = (result == 4'b0000);
    end
endmodule` },
        { name: 'counter.v', type: 'file', content: `// 4-bit Counter
module counter(
    input clk,
    input reset,
    input enable,
    output reg [3:0] count
);
    always @(posedge clk or posedge reset) begin
        if (reset)
            count <= 4'b0000;
        else if (enable)
            count <= count + 1;
    end
endmodule` },
        { name: 'mux.v', type: 'file', content: `// 4:1 Multiplexer
module mux4to1(
    input [3:0] in0, in1, in2, in3,
    input [1:0] sel,
    output reg [3:0] out
);
    always @(*) begin
        case(sel)
            2'b00: out = in0;
            2'b01: out = in1;
            2'b10: out = in2;
            2'b11: out = in3;
        endcase
    end
endmodule` }
      ]
    },
    {
      name: 'testbench',
      type: 'folder',
      expanded: false,
      children: [
        { name: 'alu_tb.v', type: 'file', content: `// ALU Testbench
module alu_tb;
    reg [3:0] a, b;
    reg [2:0] op;
    wire [3:0] result;
    wire zero;
    
    alu uut (
        .a(a),
        .b(b),
        .op(op),
        .result(result),
        .zero(zero)
    );
    
    initial begin
        $dumpfile("alu.vcd");
        $dumpvars(0, alu_tb);
        
        // Test cases
        a = 4'b1010; b = 4'b0110; op = 3'b000;
        #10;
        
        $finish;
    end
endmodule` },
        { name: 'counter_tb.v', type: 'file', content: `// Counter Testbench
module counter_tb;
    reg clk, reset, enable;
    wire [3:0] count;
    
    counter uut (
        .clk(clk),
        .reset(reset),
        .enable(enable),
        .count(count)
    );
    
    always #5 clk = ~clk;
    
    initial begin
        $dumpfile("counter.vcd");
        $dumpvars(0, counter_tb);
        
        clk = 0; reset = 1; enable = 0;
        #10 reset = 0; enable = 1;
        #100 $finish;
    end
endmodule` }
      ]
    },
    {
      name: 'docs',
      type: 'folder',
      expanded: false,
      children: [
        { name: 'README.md', type: 'file', content: `# VLSI Project

## Overview
This is a comprehensive VLSI design project containing various digital circuits.

## Modules
- ALU: Arithmetic Logic Unit
- Counter: 4-bit synchronous counter  
- MUX: 4:1 Multiplexer

## Usage
1. Compile with iverilog
2. Simulate with vvp
3. View waveforms with GTKWave` },
        { name: 'design_spec.txt', type: 'file', content: `Design Specifications

ALU Operations:
- ADD: a + b
- SUB: a - b  
- AND: a & b
- OR:  a | b
- XOR: a ^ b

Counter Features:
- 4-bit up counter
- Synchronous reset
- Enable control` }
      ]
    },
    {
      name: 'simulation',
      type: 'folder',
      expanded: false,
      children: [
        { name: 'waves', type: 'folder', children: [] },
        { name: 'scripts', type: 'folder', children: [
          { name: 'run_sim.sh', type: 'file', content: `#!/bin/bash
# Simulation script
echo "Compiling Verilog files..."
iverilog -o simulation *.v
echo "Running simulation..."
vvp simulation
echo "Opening waveforms..."
gtkwave *.vcd` }
        ]}
      ]
    }
  ]);

  const [expandedFolders, setExpandedFolders] = useState(new Set(['src']));

  const toggleFolder = (path) => {
    setExpandedFolders(prev => {
      const newSet = new Set(prev);
      if (newSet.has(path)) {
        newSet.delete(path);
      } else {
        newSet.add(path);
      }
      return newSet;
    });
  };

  const handleFileClick = (file, path) => {
    const filePath = path + '/' + file.name;
    onFileOpen({
      path: filePath,
      name: file.name,
      content: file.content || `// ${file.name}\n// File content will be loaded here\n`
    });
  };

  const createSampleFile = (type) => {
    const timestamp = Date.now();
    let fileName, content;
    
    if (type === 'verilog') {
      fileName = `module_${timestamp}.v`;
      content = `// New Verilog Module
module module_${timestamp}(
    input wire clk,
    input wire reset,
    // Add your ports here
);

    // Add your logic here

endmodule`;
    } else if (type === 'testbench') {
      fileName = `tb_${timestamp}.v`;
      content = `// Testbench
module tb_${timestamp};

    // Declare testbench signals
    reg clk, reset;
    
    // Instantiate the module under test
    // your_module uut (...);
    
    // Clock generation
    always #5 clk = ~clk;
    
    initial begin
        $dumpfile("simulation.vcd");
        $dumpvars(0, tb_${timestamp});
        
        // Initialize signals
        clk = 0;
        reset = 1;
        
        // Test sequence
        #10 reset = 0;
        
        // Add your test cases here
        
        #100 $finish;
    end
    
endmodule`;
    }
    
    // Dispatch custom event for main app to handle
    window.dispatchEvent(new CustomEvent('createSampleFile', {
      detail: { path: fileName, name: fileName, content }
    }));
  };

  const openWorkspaceDialog = () => {
    // Simulate opening a workspace
    const workspace = 'C:/Projects/VLSIProject';
    window.dispatchEvent(new CustomEvent('openWorkspace', {
      detail: { workspace }
    }));
  };

  const renderFileItem = (item, path = '', depth = 0) => {
    const currentPath = path ? `${path}/${item.name}` : item.name;
    const isExpanded = expandedFolders.has(currentPath);
    
    if (searchTerm && !item.name.toLowerCase().includes(searchTerm.toLowerCase())) {
      if (item.type === 'file') return null;
      if (item.children && !item.children.some(child => 
        child.name.toLowerCase().includes(searchTerm.toLowerCase()))) {
        return null;
      }
    }

    return (
      <div key={currentPath}>
        <div
          className={`flex items-center space-x-1 py-1 px-2 hover:bg-gray-700 cursor-pointer text-sm`}
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
          onClick={() => {
            if (item.type === 'folder') {
              toggleFolder(currentPath);
            } else {
              handleFileClick(item, path);
            }
          }}
        >
          {item.type === 'folder' ? (
            <>
              {isExpanded ? (
                <ChevronDown className="w-3 h-3 text-gray-400" />
              ) : (
                <ChevronRight className="w-3 h-3 text-gray-400" />
              )}
              {isExpanded ? (
                <FolderOpen className="w-4 h-4 text-blue-400" />
              ) : (
                <Folder className="w-4 h-4 text-blue-400" />
              )}
            </>
          ) : (
            <File className={`w-4 h-4 ml-3 ${
              item.name.endsWith('.v') ? 'text-green-400' : 
              item.name.endsWith('.md') ? 'text-blue-400' :
              item.name.endsWith('.txt') ? 'text-yellow-400' :
              item.name.endsWith('.sh') ? 'text-orange-400' :
              'text-gray-400'
            }`} />
          )}
          <span className={`${item.type === 'folder' ? 'text-blue-200' : 'text-gray-200'}`}>
            {item.name}
          </span>
        </div>
        
        {item.type === 'folder' && isExpanded && item.children && (
          <div>
            {item.children.map(child => renderFileItem(child, currentPath, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col bg-gray-800">
      {/* Header */}
      <div className="p-3 border-b border-gray-700">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-200">Explorer</span>
          <div className="flex space-x-1">
            <button
              onClick={() => createSampleFile('verilog')}
              className="p-1 hover:bg-gray-700 rounded"
              title="New Verilog File"
            >
              <Plus className="w-3 h-3" />
            </button>
            <button
              onClick={openWorkspaceDialog}
              className="p-1 hover:bg-gray-700 rounded"
              title="Open Workspace"
            >
              <FolderOpen className="w-3 h-3" />
            </button>
          </div>
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search className="w-3 h-3 absolute left-2 top-1.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search files..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-7 pr-2 py-1 text-xs bg-gray-700 border border-gray-600 rounded focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="p-2 border-b border-gray-700">
        <div className="text-xs text-gray-400 mb-2">Quick Start</div>
        <div className="space-y-1">
          <button
            onClick={() => createSampleFile('verilog')}
            className="w-full text-left px-2 py-1 text-xs bg-green-600 hover:bg-green-700 rounded flex items-center space-x-1"
          >
            <Plus className="w-3 h-3" />
            <span>New Module</span>
          </button>
          <button
            onClick={() => createSampleFile('testbench')}
            className="w-full text-left px-2 py-1 text-xs bg-blue-600 hover:bg-blue-700 rounded flex items-center space-x-1"
          >
            <Plus className="w-3 h-3" />
            <span>New Testbench</span>
          </button>
        </div>
      </div>

      {/* File Tree */}
      <div className="flex-1 overflow-auto">
        {workspaceFolder ? (
          <div className="p-2">
            <div className="text-xs text-gray-400 mb-2">
              {workspaceFolder}
            </div>
            {projectFiles.map(item => renderFileItem(item))}
          </div>
        ) : (
          <div className="p-4 text-center">
            <div className="text-gray-400 text-sm mb-3">No workspace opened</div>
            <button
              onClick={openWorkspaceDialog}
              className="px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded text-sm flex items-center space-x-2 mx-auto"
            >
              <FolderOpen className="w-4 h-4" />
              <span>Open Project</span>
            </button>
          </div>
        )}
      </div>

      {/* Sample Projects */}
      <div className="p-2 border-t border-gray-700">
        <div className="text-xs text-gray-400 mb-2">Sample Projects</div>
        <div className="space-y-1">
          <button className="w-full text-left px-2 py-1 text-xs hover:bg-gray-700 rounded">
            🔢 ALU Design
          </button>
          <button className="w-full text-left px-2 py-1 text-xs hover:bg-gray-700 rounded">
            🕐 Counter Design
          </button>
          <button className="w-full text-left px-2 py-1 text-xs hover:bg-gray-700 rounded">
            🔄 FSM Design
          </button>
        </div>
      </div>
    </div>
  );
}

export default WorkingFileTree;

const WorkingFileTree = ({ workspaceFolder, onFileOpen, onFileCreate }) => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  // Simulate file loading
  useEffect(() => {
    if (workspaceFolder) {
      setLoading(true);
      // Simulate loading files
      setTimeout(() => {
        const mockFiles = [
          { name: 'src', isDirectory: true, path: workspaceFolder + '/src' },
          { name: 'main.v', isDirectory: false, path: workspaceFolder + '/main.v' },
          { name: 'testbench.v', isDirectory: false, path: workspaceFolder + '/testbench.v' },
          { name: 'README.md', isDirectory: false, path: workspaceFolder + '/README.md' }
        ];
        setFiles(mockFiles);
        setLoading(false);
      }, 500);
    } else {
      setFiles([]);
    }
  }, [workspaceFolder]);

  const handleFileClick = (file) => {
    if (file.isDirectory) {
      // Handle directory expansion later
      return;
    }
    
    // Create mock file content based on extension
    let content = '';
    if (file.name.endsWith('.v')) {
      content = `// ${file.name}
module ${file.name.replace('.v', '')}(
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

endmodule`;
    } else if (file.name.endsWith('.md')) {
      content = `# ${file.name.replace('.md', '')}

This is a sample README file for your VLSI project.

## Features
- Verilog modules
- Testbenches
- Simulation support

## Getting Started
1. Open your Verilog files
2. Compile with F7
3. Simulate with F5
`;
    } else {
      content = `// Content of ${file.name}`;
    }

    onFileOpen({
      name: file.name,
      path: file.path,
      content: content
    });
  };

  const createNewFile = () => {
    const fileName = `new_file_${Date.now()}.v`;
    const newFile = {
      name: fileName,
      path: workspaceFolder ? `${workspaceFolder}/${fileName}` : fileName,
      content: `// New Verilog file
module new_module(
    input wire clk,
    input wire reset
);

    // Add your logic here

endmodule`
    };
    
    onFileCreate(newFile);
  };

  if (!workspaceFolder) {
    return (
      <div className="h-full flex flex-col">
        <div className="p-2 border-b border-gray-700 flex items-center justify-between">
          <span className="text-sm font-medium text-gray-300">Explorer</span>
        </div>
        
        <div className="flex-1 p-4 text-center text-gray-500">
          <Folder className="w-8 h-8 mx-auto mb-2" />
          <p className="text-sm">No workspace folder selected</p>
          <p className="text-xs mt-1">Click "Open Project" to get started</p>
          
          <div className="mt-4">
            <button 
              onClick={() => {
                // Mock workspace opening
                const mockWorkspace = 'C:/Projects/VLSIProject';
                window.dispatchEvent(new CustomEvent('openWorkspace', { 
                  detail: { workspace: mockWorkspace }
                }));
              }}
              className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
            >
              Open Sample Project
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="p-2 border-b border-gray-700 flex items-center justify-between">
        <span className="text-sm font-medium text-gray-300">Explorer</span>
        <button
          onClick={createNewFile}
          className="p-1 hover:bg-gray-700 rounded"
          title="New File"
        >
          <Plus className="w-4 h-4 text-gray-400" />
        </button>
      </div>
      
      <div className="flex-1 overflow-auto">
        <div className="p-1">
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-1 px-2">
            {workspaceFolder.split('/').pop() || workspaceFolder.split('\\').pop()}
          </div>
          
          {loading ? (
            <div className="p-4 text-center text-gray-500">
              <div className="text-sm">Loading files...</div>
            </div>
          ) : (
            files.map((file) => (
              <div
                key={file.path}
                className="flex items-center space-x-1 px-2 py-1 cursor-pointer hover:bg-gray-700 rounded"
                onClick={() => handleFileClick(file)}
              >
                {file.isDirectory ? (
                  <>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                    <Folder className="w-4 h-4 text-blue-400" />
                  </>
                ) : (
                  <>
                    <div className="w-4" />
                    <File className={`w-4 h-4 ${
                      file.name.endsWith('.v') || file.name.endsWith('.sv') 
                        ? 'text-green-400' 
                        : 'text-gray-400'
                    }`} />
                  </>
                )}
                <span className={`text-sm ${
                  file.name.endsWith('.v') || file.name.endsWith('.sv')
                    ? 'text-green-300' 
                    : 'text-gray-300'
                }`}>
                  {file.name}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkingFileTree;
