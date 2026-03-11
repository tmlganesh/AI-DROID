import React, { useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';

const WorkingEditor = ({ file, onFileChange, onSave, onCursorChange }) => {
  const editorRef = useRef(null);

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    
    // Register Verilog language if not already registered
    try {
      if (!monaco.languages.getLanguages().find(lang => lang.id === 'verilog')) {
        monaco.languages.register({ id: 'verilog' });
        
        // Define Verilog tokens
        monaco.languages.setMonarchTokensProvider('verilog', {
          tokenizer: {
            root: [
              [/\b(module|endmodule|input|output|inout|wire|reg|always|begin|end|if|else|case|endcase)\b/, 'keyword'],
              [/\b(posedge|negedge)\b/, 'keyword.control'],
              [/\b\d+\b/, 'number'],
              [/\/\/.*$/, 'comment'],
              [/".*?"/, 'string'],
            ]
          }
        });

        // Set theme colors
        monaco.editor.defineTheme('verilog-dark', {
          base: 'vs-dark',
          inherit: true,
          rules: [
            { token: 'keyword', foreground: '569cd6' },
            { token: 'keyword.control', foreground: 'c586c0' },
            { token: 'number', foreground: 'b5cea8' },
            { token: 'comment', foreground: '6a9955' },
            { token: 'string', foreground: 'ce9178' },
          ],
          colors: {}
        });
      }
    } catch (error) {
      console.log('Monaco language registration error:', error);
    }

    // Add cursor position tracking
    if (onCursorChange) {
      editor.onDidChangeCursorPosition(() => {
        const position = editor.getPosition();
        if (position) {
          onCursorChange({
            line: position.lineNumber,
            column: position.column
          });
        }
      });
    }

    // Add save shortcut
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      if (onSave && file) {
        onSave(file.path, editor.getValue());
      }
    });
  };

  const getLanguage = (filename) => {
    if (!filename) return 'plaintext';
    if (filename.endsWith('.v') || filename.endsWith('.sv')) return 'verilog';
    if (filename.endsWith('.vhd') || filename.endsWith('.vhdl')) return 'vhdl';
    return 'plaintext';
  };

  if (!file) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-900 text-gray-500">
        <div className="text-center">
          <div className="text-4xl mb-4">⚡</div>
          <h2 className="text-xl mb-2">VLSI Droid</h2>
          <p>Open a file to start editing</p>
          <div className="mt-4">
            <button 
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              onClick={() => {
                // Create a sample file
                const sampleFile = {
                  name: 'sample.v',
                  path: 'sample.v',
                  content: `// Sample Verilog Module
module sample_module(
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
                if (onFileChange) {
                  // This is a hack to create a sample file
                  window.sampleFile = sampleFile;
                  window.dispatchEvent(new CustomEvent('createSampleFile', { detail: sampleFile }));
                }
              }}
            >
              Create Sample File
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full">
      <Editor
        height="100%"
        language={getLanguage(file.name)}
        value={file.content}
        onChange={onFileChange}
        onMount={handleEditorDidMount}
        theme="verilog-dark"
        options={{
          minimap: { enabled: true },
          fontSize: 14,
          lineNumbers: 'on',
          roundedSelection: false,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          folding: true,
          wordWrap: 'on',
          suggestOnTriggerCharacters: true,
          quickSuggestions: true,
          autoIndent: 'full',
          formatOnPaste: true,
          formatOnType: true,
          tabSize: 4,
          insertSpaces: true
        }}
      />
    </div>
  );
};

export default WorkingEditor;
