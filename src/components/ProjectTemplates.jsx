import React, { useState } from 'react';
import { X, FileText, Cpu, Zap, Clock, Database } from 'lucide-react';

const ProjectTemplates = ({ isOpen, onClose, onCreateProject }) => {
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [projectName, setProjectName] = useState('');

  const templates = [
    {
      id: 'basic_verilog',
      name: 'Basic Verilog Module',
      description: 'Simple combinational logic module with testbench',
      icon: <FileText className="w-8 h-8 text-blue-500" />,
      category: 'Basic',
      files: {
        'main.v': `// Basic Verilog module
module basic_logic(
    input wire [3:0] a,
    input wire [3:0] b,
    input wire sel,
    output wire [3:0] out
);

    assign out = sel ? a : b;

endmodule`,
        'basic_logic_tb.v': `// Testbench for basic_logic
\`timescale 1ns / 1ps

module basic_logic_tb;
    reg [3:0] a, b;
    reg sel;
    wire [3:0] out;
    
    basic_logic uut (
        .a(a),
        .b(b),
        .sel(sel),
        .out(out)
    );
    
    initial begin
        $dumpfile("basic_logic.vcd");
        $dumpvars(0, basic_logic_tb);
        
        a = 4'hA; b = 4'h5; sel = 0; #10;
        a = 4'hA; b = 4'h5; sel = 1; #10;
        a = 4'hF; b = 4'h0; sel = 0; #10;
        a = 4'hF; b = 4'h0; sel = 1; #10;
        
        $finish;
    end
endmodule`
      }
    },
    {
      id: 'counter',
      name: 'Counter Design',
      description: 'Synchronous counter with reset and enable',
      icon: <Clock className="w-8 h-8 text-green-500" />,
      category: 'Sequential',
      files: {
        'counter.v': `// Synchronous Counter
module counter #(
    parameter WIDTH = 8
)(
    input wire clk,
    input wire reset,
    input wire enable,
    output reg [WIDTH-1:0] count
);

    always @(posedge clk or posedge reset) begin
        if (reset)
            count <= {WIDTH{1'b0}};
        else if (enable)
            count <= count + 1;
    end

endmodule`,
        'counter_tb.v': `// Counter testbench
\`timescale 1ns / 1ps

module counter_tb;
    parameter WIDTH = 8;
    
    reg clk, reset, enable;
    wire [WIDTH-1:0] count;
    
    counter #(.WIDTH(WIDTH)) uut (
        .clk(clk),
        .reset(reset),
        .enable(enable),
        .count(count)
    );
    
    // Clock generation
    initial begin
        clk = 0;
        forever #5 clk = ~clk;
    end
    
    initial begin
        $dumpfile("counter.vcd");
        $dumpvars(0, counter_tb);
        
        reset = 1; enable = 0; #20;
        reset = 0; enable = 1; #100;
        enable = 0; #20;
        enable = 1; #50;
        
        $finish;
    end
endmodule`
      }
    },
    {
      id: 'processor',
      name: 'Simple Processor',
      description: 'Basic CPU with ALU and control unit',
      icon: <Cpu className="w-8 h-8 text-purple-500" />,
      category: 'Advanced',
      files: {
        'simple_cpu.v': `// Simple CPU design
module simple_cpu(
    input wire clk,
    input wire reset,
    input wire [15:0] instruction,
    output reg [7:0] result,
    output reg [3:0] pc
);

    reg [7:0] reg_a, reg_b;
    reg [3:0] opcode;
    reg [7:0] alu_out;
    
    always @(*) begin
        opcode = instruction[15:12];
        case (opcode)
            4'b0000: alu_out = reg_a + reg_b;  // ADD
            4'b0001: alu_out = reg_a - reg_b;  // SUB
            4'b0010: alu_out = reg_a & reg_b;  // AND
            4'b0011: alu_out = reg_a | reg_b;  // OR
            default: alu_out = 8'h00;
        endcase
    end
    
    always @(posedge clk or posedge reset) begin
        if (reset) begin
            pc <= 4'h0;
            reg_a <= 8'h00;
            reg_b <= 8'h00;
            result <= 8'h00;
        end else begin
            pc <= pc + 1;
            reg_a <= instruction[11:4];
            reg_b <= instruction[3:0];
            result <= alu_out;
        end
    end

endmodule`,
        'simple_cpu_tb.v': `// Simple CPU testbench
\`timescale 1ns / 1ps

module simple_cpu_tb;
    reg clk, reset;
    reg [15:0] instruction;
    wire [7:0] result;
    wire [3:0] pc;
    
    simple_cpu uut (
        .clk(clk),
        .reset(reset),
        .instruction(instruction),
        .result(result),
        .pc(pc)
    );
    
    initial begin
        clk = 0;
        forever #5 clk = ~clk;
    end
    
    initial begin
        $dumpfile("simple_cpu.vcd");
        $dumpvars(0, simple_cpu_tb);
        
        reset = 1; instruction = 16'h0000; #20;
        reset = 0;
        
        instruction = 16'h0A05; #10; // ADD A=0xA, B=0x5
        instruction = 16'h1A05; #10; // SUB A=0xA, B=0x5
        instruction = 16'h2FF0; #10; // AND A=0xF, B=0xF
        instruction = 16'h3050; #10; // OR A=0x5, B=0x0
        
        #50 $finish;
    end
endmodule`
      }
    },
    {
      id: 'memory',
      name: 'Memory Module',
      description: 'RAM/ROM with read/write operations',
      icon: <Database className="w-8 h-8 text-orange-500" />,
      category: 'Memory',
      files: {
        'memory.v': `// Memory module
module memory #(
    parameter ADDR_WIDTH = 8,
    parameter DATA_WIDTH = 8,
    parameter DEPTH = 256
)(
    input wire clk,
    input wire we,
    input wire [ADDR_WIDTH-1:0] addr,
    input wire [DATA_WIDTH-1:0] data_in,
    output reg [DATA_WIDTH-1:0] data_out
);

    reg [DATA_WIDTH-1:0] mem [0:DEPTH-1];
    
    // Initialize memory
    initial begin
        integer i;
        for (i = 0; i < DEPTH; i = i + 1)
            mem[i] = i[DATA_WIDTH-1:0];
    end
    
    always @(posedge clk) begin
        if (we)
            mem[addr] <= data_in;
        else
            data_out <= mem[addr];
    end

endmodule`,
        'memory_tb.v': `// Memory testbench
\`timescale 1ns / 1ps

module memory_tb;
    parameter ADDR_WIDTH = 8;
    parameter DATA_WIDTH = 8;
    
    reg clk, we;
    reg [ADDR_WIDTH-1:0] addr;
    reg [DATA_WIDTH-1:0] data_in;
    wire [DATA_WIDTH-1:0] data_out;
    
    memory #(
        .ADDR_WIDTH(ADDR_WIDTH),
        .DATA_WIDTH(DATA_WIDTH)
    ) uut (
        .clk(clk),
        .we(we),
        .addr(addr),
        .data_in(data_in),
        .data_out(data_out)
    );
    
    initial begin
        clk = 0;
        forever #5 clk = ~clk;
    end
    
    initial begin
        $dumpfile("memory.vcd");
        $dumpvars(0, memory_tb);
        
        we = 0; addr = 0; data_in = 0; #10;
        
        // Read initial values
        addr = 8'h00; #10;
        addr = 8'h01; #10;
        addr = 8'h02; #10;
        
        // Write new values
        we = 1;
        addr = 8'h00; data_in = 8'hAA; #10;
        addr = 8'h01; data_in = 8'h55; #10;
        
        // Read back
        we = 0;
        addr = 8'h00; #10;
        addr = 8'h01; #10;
        
        $finish;
    end
endmodule`
      }
    },
    {
      id: 'fsm',
      name: 'Finite State Machine',
      description: 'State machine with state encoding',
      icon: <Zap className="w-8 h-8 text-yellow-500" />,
      category: 'Control',
      files: {
        'fsm.v': `// Finite State Machine
module fsm(
    input wire clk,
    input wire reset,
    input wire start,
    input wire done,
    output reg busy,
    output reg valid
);

    // State encoding
    localparam IDLE   = 2'b00;
    localparam ACTIVE = 2'b01;
    localparam FINISH = 2'b10;
    
    reg [1:0] state, next_state;
    
    // State register
    always @(posedge clk or posedge reset) begin
        if (reset)
            state <= IDLE;
        else
            state <= next_state;
    end
    
    // Next state logic
    always @(*) begin
        case (state)
            IDLE: begin
                if (start)
                    next_state = ACTIVE;
                else
                    next_state = IDLE;
            end
            ACTIVE: begin
                if (done)
                    next_state = FINISH;
                else
                    next_state = ACTIVE;
            end
            FINISH: begin
                next_state = IDLE;
            end
            default: next_state = IDLE;
        endcase
    end
    
    // Output logic
    always @(*) begin
        case (state)
            IDLE: begin
                busy = 1'b0;
                valid = 1'b0;
            end
            ACTIVE: begin
                busy = 1'b1;
                valid = 1'b0;
            end
            FINISH: begin
                busy = 1'b0;
                valid = 1'b1;
            end
            default: begin
                busy = 1'b0;
                valid = 1'b0;
            end
        endcase
    end

endmodule`,
        'fsm_tb.v': `// FSM testbench
\`timescale 1ns / 1ps

module fsm_tb;
    reg clk, reset, start, done;
    wire busy, valid;
    
    fsm uut (
        .clk(clk),
        .reset(reset),
        .start(start),
        .done(done),
        .busy(busy),
        .valid(valid)
    );
    
    initial begin
        clk = 0;
        forever #5 clk = ~clk;
    end
    
    initial begin
        $dumpfile("fsm.vcd");
        $dumpvars(0, fsm_tb);
        
        reset = 1; start = 0; done = 0; #20;
        reset = 0; #10;
        
        // Start operation
        start = 1; #10;
        start = 0; #30;
        
        // Complete operation
        done = 1; #10;
        done = 0; #10;
        
        // Another cycle
        start = 1; #10;
        start = 0; #20;
        done = 1; #10;
        done = 0; #10;
        
        $finish;
    end
endmodule`
      }
    }
  ];

  const handleCreateProject = () => {
    if (!selectedTemplate || !projectName) return;
    
    const template = templates.find(t => t.id === selectedTemplate);
    onCreateProject(projectName, template);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg shadow-xl w-4/5 max-w-4xl h-4/5 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">Create New VLSI Project</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Template List */}
          <div className="w-1/2 p-6 overflow-y-auto border-r border-gray-700">
            <h3 className="text-lg font-semibold mb-4 text-white">Project Templates</h3>
            <div className="space-y-3">
              {templates.map((template) => (
                <div
                  key={template.id}
                  onClick={() => setSelectedTemplate(template.id)}
                  className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                    selectedTemplate === template.id
                      ? 'border-blue-500 bg-blue-900 bg-opacity-30'
                      : 'border-gray-600 hover:border-gray-500 bg-gray-700'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    {template.icon}
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-medium text-white">{template.name}</h4>
                        <span className="px-2 py-1 text-xs bg-gray-600 text-gray-300 rounded">
                          {template.category}
                        </span>
                      </div>
                      <p className="text-sm text-gray-400 mt-1">{template.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Template Preview */}
          <div className="w-1/2 p-6 flex flex-col">
            {selectedTemplate ? (
              <>
                <h3 className="text-lg font-semibold mb-4 text-white">Project Setup</h3>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Project Name
                  </label>
                  <input
                    type="text"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="Enter project name..."
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex-1 overflow-hidden">
                  <h4 className="text-sm font-medium text-gray-300 mb-2">Template Files:</h4>
                  <div className="space-y-2 overflow-y-auto max-h-64">
                    {Object.keys(templates.find(t => t.id === selectedTemplate)?.files || {}).map((filename) => (
                      <div key={filename} className="flex items-center space-x-2 text-sm">
                        <FileText className="w-4 h-4 text-blue-400" />
                        <span className="text-gray-300">{filename}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6">
                  <button
                    onClick={handleCreateProject}
                    disabled={!projectName}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
                  >
                    Create Project
                  </button>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-400">
                <div className="text-center">
                  <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>Select a template to get started</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectTemplates;
