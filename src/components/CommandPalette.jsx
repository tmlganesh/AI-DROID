import React, { useState, useEffect, useRef } from 'react';
import { Search, X, ChevronDown, Settings } from 'lucide-react';

const CommandPalette = ({ isOpen, onClose, onCommand }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  const commands = [
    { id: 'file.new', title: 'File: New File', shortcut: 'Ctrl+N', category: 'File' },
    { id: 'file.open', title: 'File: Open Workspace', shortcut: 'Ctrl+O', category: 'File' },
    { id: 'file.save', title: 'File: Save', shortcut: 'Ctrl+S', category: 'File' },
    { id: 'file.saveAll', title: 'File: Save All', shortcut: 'Ctrl+K S', category: 'File' },
    { id: 'file.close', title: 'File: Close', shortcut: 'Ctrl+W', category: 'File' },
    
    { id: 'edit.find', title: 'Edit: Find', shortcut: 'Ctrl+F', category: 'Edit' },
    { id: 'edit.replace', title: 'Edit: Replace', shortcut: 'Ctrl+H', category: 'Edit' },
    { id: 'edit.findInFiles', title: 'Edit: Find in Files', shortcut: 'Ctrl+Shift+F', category: 'Edit' },
    
    { id: 'view.toggleSidebar', title: 'View: Toggle Sidebar', shortcut: 'Ctrl+B', category: 'View' },
    { id: 'view.toggleTerminal', title: 'View: Toggle Terminal', shortcut: 'Ctrl+`', category: 'View' },
    { id: 'view.zenMode', title: 'View: Zen Mode', shortcut: 'Ctrl+K Z', category: 'View' },
    { id: 'view.toggleMinimap', title: 'View: Toggle Minimap', shortcut: '', category: 'View' },
    { id: 'view.toggleWordWrap', title: 'View: Toggle Word Wrap', shortcut: 'Alt+Z', category: 'View' },
    
    { id: 'verilog.compile', title: 'Verilog: Compile and Simulate', shortcut: 'F5', category: 'Verilog' },
    { id: 'verilog.generateTestbench', title: 'Verilog: Generate Testbench', shortcut: '', category: 'Verilog' },
    { id: 'verilog.formatDocument', title: 'Verilog: Format Document', shortcut: 'Shift+Alt+F', category: 'Verilog' },
    
    { id: 'ai.openChat', title: 'AI: Open Assistant', shortcut: '', category: 'AI' },
    { id: 'ai.generateCode', title: 'AI: Generate Code', shortcut: '', category: 'AI' },
    { id: 'ai.explainCode', title: 'AI: Explain Code', shortcut: '', category: 'AI' },
    
    { id: 'terminal.new', title: 'Terminal: New Terminal', shortcut: 'Ctrl+Shift+`', category: 'Terminal' },
    { id: 'terminal.clear', title: 'Terminal: Clear', shortcut: '', category: 'Terminal' },
    
    { id: 'settings.open', title: 'Settings: Open Settings', shortcut: 'Ctrl+,', category: 'Settings' },
    { id: 'settings.keyboardShortcuts', title: 'Settings: Keyboard Shortcuts', shortcut: 'Ctrl+K Ctrl+S', category: 'Settings' }
  ];

  const filteredCommands = commands.filter(cmd =>
    cmd.title.toLowerCase().includes(query.toLowerCase()) ||
    cmd.category.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % filteredCommands.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + filteredCommands.length) % filteredCommands.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        onCommand(filteredCommands[selectedIndex].id);
        onClose();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center pt-20 z-50">
      <div className="bg-gray-800 rounded-lg shadow-xl w-96 max-h-96 overflow-hidden">
        {/* Header */}
        <div className="flex items-center p-3 border-b border-gray-700">
          <Search className="w-4 h-4 text-gray-400 mr-2" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Type a command..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent text-white outline-none placeholder-gray-400"
          />
          <button
            onClick={onClose}
            className="ml-2 p-1 hover:bg-gray-700 rounded"
          >
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        {/* Commands list */}
        <div className="max-h-80 overflow-y-auto">
          {filteredCommands.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              No commands found
            </div>
          ) : (
            filteredCommands.map((command, index) => (
              <div
                key={command.id}
                className={`px-3 py-2 cursor-pointer flex items-center justify-between ${
                  index === selectedIndex ? 'bg-blue-600' : 'hover:bg-gray-700'
                }`}
                onClick={() => {
                  onCommand(command.id);
                  onClose();
                }}
              >
                <div className="flex flex-col">
                  <span className="text-sm text-white">{command.title}</span>
                  <span className="text-xs text-gray-400">{command.category}</span>
                </div>
                {command.shortcut && (
                  <span className="text-xs text-gray-400 bg-gray-900 px-2 py-1 rounded">
                    {command.shortcut}
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
