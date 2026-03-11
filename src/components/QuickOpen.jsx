import React, { useState, useEffect, useRef } from 'react';
import { Search, X, FileText, Clock } from 'lucide-react';

const QuickOpen = ({ isOpen, onClose, onOpenFile, workspaceFolder, recentFiles }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [allFiles, setAllFiles] = useState([]);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen && workspaceFolder) {
      loadWorkspaceFiles();
    }
  }, [isOpen, workspaceFolder]);

  const loadWorkspaceFiles = async () => {
    if (!workspaceFolder || !window.electronAPI) return;
    
    try {
      const files = await scanDirectory(workspaceFolder);
      setAllFiles(files);
    } catch (error) {
      console.error('Error loading workspace files:', error);
    }
  };

  const scanDirectory = async (dirPath, files = []) => {
    try {
      const result = await window.electronAPI.readDir(dirPath);
      if (result.success) {
        for (const item of result.items) {
          if (item.isDirectory) {
            await scanDirectory(item.path, files);
          } else {
            // Only include code files
            if (item.name.match(/\.(v|sv|vhd|vhdl|js|jsx|ts|tsx|py|c|cpp|h|hpp|txt|md|json)$/i)) {
              files.push({
                name: item.name,
                path: item.path,
                relativePath: item.path.replace(workspaceFolder, '').replace(/^[\\\/]/, '')
              });
            }
          }
        }
      }
    } catch (error) {
      console.error('Error scanning directory:', dirPath, error);
    }
    return files;
  };

  const filteredItems = [
    // Recent files first
    ...recentFiles
      .filter(file => file.name.toLowerCase().includes(query.toLowerCase()))
      .map(file => ({ ...file, isRecent: true })),
    // Then workspace files
    ...allFiles
      .filter(file => 
        file.name.toLowerCase().includes(query.toLowerCase()) ||
        file.relativePath.toLowerCase().includes(query.toLowerCase())
      )
      .filter(file => !recentFiles.some(recent => recent.path === file.path))
  ];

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
      setSelectedIndex(prev => (prev + 1) % filteredItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + filteredItems.length) % filteredItems.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        onOpenFile(filteredItems[selectedIndex].path);
        onClose();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  const getFileIcon = (fileName) => {
    if (fileName.endsWith('.v') || fileName.endsWith('.sv')) return '⚡';
    if (fileName.endsWith('.vhd') || fileName.endsWith('.vhdl')) return '🔧';
    if (fileName.endsWith('.js') || fileName.endsWith('.jsx')) return '📜';
    if (fileName.endsWith('.ts') || fileName.endsWith('.tsx')) return '📘';
    if (fileName.endsWith('.py')) return '🐍';
    if (fileName.endsWith('.md')) return '📝';
    if (fileName.endsWith('.json')) return '📋';
    return '📄';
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
            placeholder="Go to file..."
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

        {/* Files list */}
        <div className="max-h-80 overflow-y-auto">
          {filteredItems.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              {query ? 'No files found' : 'No files available'}
            </div>
          ) : (
            filteredItems.map((file, index) => (
              <div
                key={file.path}
                className={`px-3 py-2 cursor-pointer flex items-center space-x-3 ${
                  index === selectedIndex ? 'bg-blue-600' : 'hover:bg-gray-700'
                }`}
                onClick={() => {
                  onOpenFile(file.path);
                  onClose();
                }}
              >
                <span className="text-lg">{getFileIcon(file.name)}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-white truncate">{file.name}</span>
                    {file.isRecent && (
                      <Clock className="w-3 h-3 text-gray-400 flex-shrink-0" />
                    )}
                  </div>
                  <span className="text-xs text-gray-400 truncate block">
                    {file.relativePath || file.path}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-3 py-2 bg-gray-900 border-t border-gray-700 text-xs text-gray-400">
          Use ↑↓ to navigate, Enter to open, Esc to cancel
        </div>
      </div>
    </div>
  );
};

export default QuickOpen;
