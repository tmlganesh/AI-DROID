import React, { useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';

const MonacoEditor = ({ file, onFileChange, onSave, onCursorChange }) => {
  const editorRef = useRef(null);

  useEffect(() => {
    // Configure Monaco Editor for Verilog
    const configureEditor = async () => {
      const monaco = await import('monaco-editor');
      
      // Register Verilog language
      monaco.languages.register({ id: 'verilog' });
      
      // Define Verilog syntax highlighting
      monaco.languages.setMonarchTokensProvider('verilog', {
        tokenizer: {
          root: [
            [/\b(module|endmodule|input|output|inout|wire|reg|integer|parameter|localparam|always|initial|begin|end|if|else|case|casex|casez|default|endcase|for|while|repeat|forever|function|endfunction|task|endtask|assign|generate|endgenerate)\b/, 'keyword'],
            [/\b(and|or|not|nand|nor|xor|xnor|buf|bufif0|bufif1|notif0|notif1)\b/, 'keyword.operator'],
            [/\b(posedge|negedge)\b/, 'keyword.control'],
            [/\b\d+('([bB][01_]+|[oO][0-7_]+|[dD][0-9_]+|[hH][0-9a-fA-F_]+))?\b/, 'number'],
            [/\/\/.*$/, 'comment'],
            [/\/\*/, 'comment', '@comment'],
            [/"([^"\\]|\\.)*$/, 'string.invalid'],
            [/"/, 'string', '@string'],
            [/`\w+/, 'keyword.directive'],
            [/#\d+/, 'number.delay'],
          ],
          comment: [
            [/[^\/*]+/, 'comment'],
            [/\*\//, 'comment', '@pop'],
            [/[\/*]/, 'comment']
          ],
          string: [
            [/[^\\"]+/, 'string'],
            [/\\./, 'string.escape.invalid'],
            [/"/, 'string', '@pop']
          ]
        }
      });

      // Register completion provider for Verilog
      monaco.languages.registerCompletionItemProvider('verilog', {
        provideCompletionItems: async (model, position) => {
          const word = model.getWordUntilPosition(position);
          const range = {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: word.startColumn,
            endColumn: word.endColumn
          };

          // Basic Verilog completions
          const suggestions = [
            {
              label: 'module',
              kind: monaco.languages.CompletionItemKind.Keyword,
              insertText: 'module ${1:module_name}(${2:ports});\n\t${3:// module body}\nendmodule',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              range: range
            },
            {
              label: 'always',
              kind: monaco.languages.CompletionItemKind.Keyword,
              insertText: 'always @(${1:sensitivity_list}) begin\n\t${2:// logic}\nend',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              range: range
            },
            {
              label: 'if',
              kind: monaco.languages.CompletionItemKind.Keyword,
              insertText: 'if (${1:condition}) begin\n\t${2:// true branch}\nend else begin\n\t${3:// false branch}\nend',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              range: range
            },
            {
              label: 'case',
              kind: monaco.languages.CompletionItemKind.Keyword,
              insertText: 'case (${1:expression})\n\t${2:value}: begin\n\t\t${3:// case body}\n\tend\n\tdefault: begin\n\t\t${4:// default case}\n\tend\nendcase',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              range: range
            }
          ];

          // AI-powered completion
          if (window.electronAPI && word.word.length > 2) {
            try {
              const context = model.getValue();
              const result = await window.electronAPI.aiComplete(word.word, context);
              if (result.success) {
                suggestions.push({
                  label: 'AI Suggestion',
                  kind: monaco.languages.CompletionItemKind.Text,
                  insertText: result.completion,
                  range: range,
                  detail: 'AI-powered completion'
                });
              }
            } catch (error) {
              console.error('AI completion error:', error);
            }
          }

          return { suggestions };
        }
      });
    };

    configureEditor();
  }, []);

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    
    // Add save keyboard shortcut
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      if (file && onSave) {
        onSave(file.path, editor.getValue());
      }
    });

    // Track cursor position changes
    editor.onDidChangeCursorPosition((e) => {
      if (onCursorChange) {
        onCursorChange({
          line: e.position.lineNumber,
          column: e.position.column
        });
      }
    });

    // Add more shortcuts
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyD, () => {
      editor.trigger('', 'editor.action.duplicateSelection');
    });

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Slash, () => {
      editor.trigger('', 'editor.action.commentLine');
    });

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyK, () => {
      editor.trigger('', 'editor.action.deleteLines');
    });

    // Format document
    editor.addCommand(monaco.KeyMod.Shift | monaco.KeyMod.Alt | monaco.KeyCode.KeyF, () => {
      editor.trigger('', 'editor.action.formatDocument');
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
        theme="vs-dark"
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
          quickSuggestions: {
            other: true,
            comments: false,
            strings: false
          },
          parameterHints: {
            enabled: true
          },
          autoIndent: 'full',
          formatOnPaste: true,
          formatOnType: true,
          // Enhanced features
          bracketMatching: 'always',
          autoClosingBrackets: 'always',
          autoClosingQuotes: 'always',
          autoSurround: 'languageDefined',
          copyWithSyntaxHighlighting: true,
          cursorBlinking: 'blink',
          cursorSmoothCaretAnimation: true,
          dragAndDrop: true,
          find: {
            addExtraSpaceOnTop: false,
            autoFindInSelection: 'never',
            globalFindClipboard: false
          },
          fontLigatures: true,
          glyphMargin: true,
          hover: {
            enabled: true,
            delay: 300
          },
          lightbulb: {
            enabled: true
          },
          links: true,
          matchBrackets: 'near',
          mouseWheelZoom: true,
          multiCursorModifier: 'ctrlCmd',
          occurrencesHighlight: true,
          overviewRulerBorder: false,
          renderControlCharacters: false,
          renderIndentGuides: true,
          renderLineHighlight: 'line',
          renderWhitespace: 'selection',
          scrollbar: {
            useShadows: false,
            vertical: 'visible',
            horizontal: 'visible',
            horizontalScrollbarSize: 10,
            verticalScrollbarSize: 10
          },
          selectOnLineNumbers: true,
          selectionHighlight: true,
          showFoldingControls: 'mouseover',
          smoothScrolling: true,
          tabCompletion: 'on',
          useTabStops: true,
          wordBasedSuggestions: true
        }}
      />
    </div>
  );
};

export default MonacoEditor;
