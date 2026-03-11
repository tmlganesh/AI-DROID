import React, { useState, useEffect } from 'react';
import { ChevronRight, ChevronDown, File, Folder, Plus } from 'lucide-react';

const FileTree = ({ workspaceFolder, onFileOpen, onFileCreate }) => {
  const [tree, setTree] = useState([]);
  const [expandedFolders, setExpandedFolders] = useState(new Set());

  useEffect(() => {
    if (workspaceFolder) {
      loadDirectory(workspaceFolder);
    }
  }, [workspaceFolder]);

  const loadDirectory = async (path, isRoot = true) => {
    const result = await window.electronAPI.readDir(path);
    if (result.success) {
      if (isRoot) {
        setTree(result.items);
        setExpandedFolders(new Set([path]));
      }
      return result.items;
    }
    return [];
  };

  const toggleFolder = async (folderPath) => {
    const newExpanded = new Set(expandedFolders);
    if (expandedFolders.has(folderPath)) {
      newExpanded.delete(folderPath);
    } else {
      newExpanded.add(folderPath);
      // Load folder contents if not already loaded
      const items = await loadDirectory(folderPath, false);
      // Update tree with nested items
      // This is a simplified implementation - in a real app you'd want a more sophisticated tree structure
    }
    setExpandedFolders(newExpanded);
  };

  const handleFileClick = (item) => {
    if (item.isDirectory) {
      toggleFolder(item.path);
    } else {
      onFileOpen(item.path);
    }
  };

  const FileTreeItem = ({ item, level = 0 }) => {
    const isExpanded = expandedFolders.has(item.path);
    const isVerilogFile = item.name.endsWith('.v') || item.name.endsWith('.sv');
    
    return (
      <div>
        <div
          className={`flex items-center space-x-1 px-2 py-1 cursor-pointer hover:bg-gray-700 ${
            level > 0 ? 'ml-' + (level * 4) : ''
          }`}
          onClick={() => handleFileClick(item)}
        >
          {item.isDirectory ? (
            <>
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-gray-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-gray-400" />
              )}
              <Folder className="w-4 h-4 text-blue-400" />
            </>
          ) : (
            <>
              <div className="w-4" />
              <File className={`w-4 h-4 ${isVerilogFile ? 'text-green-400' : 'text-gray-400'}`} />
            </>
          )}
          <span className={`text-sm ${isVerilogFile ? 'text-green-300' : 'text-gray-300'}`}>
            {item.name}
          </span>
        </div>
      </div>
    );
  };

  if (!workspaceFolder) {
    return (
      <div className="h-full flex flex-col">
        <div className="p-2 border-b border-gray-700">
          <span className="text-sm font-medium text-gray-300">Explorer</span>
        </div>
        
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div className="mb-6">
            <Folder className="w-16 h-16 mx-auto mb-4 text-gray-600" />
            <h3 className="text-lg font-semibold text-white mb-2">Welcome to VLSI Droid</h3>
            <p className="text-sm text-gray-400 mb-4">Professional VLSI Development Environment</p>
          </div>
          
          <div className="space-y-3 w-full max-w-xs">
            <button
              onClick={() => {
                // Trigger the new project dialog
                window.dispatchEvent(new CustomEvent('openProjectTemplates'));
              }}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium text-white transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Project</span>
            </button>
            
            <button
              onClick={() => {
                // Trigger open workspace
                window.dispatchEvent(new CustomEvent('openWorkspace'));
              }}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-medium text-white transition-colors"
            >
              <Folder className="w-4 h-4" />
              <span>Open Existing Project</span>
            </button>
            
            <button
              onClick={onFileCreate}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-medium text-white transition-colors"
            >
              <File className="w-4 h-4" />
              <span>New File</span>
            </button>
          </div>
          
          <div className="mt-8 text-xs text-gray-500">
            <p>💡 Tip: Use Ctrl+Shift+P for command palette</p>
            <p>⚡ Press F5 to run simulation</p>
            <p>🔧 Press F7 to compile Verilog</p>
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
          onClick={onFileCreate}
          className="p-1 hover:bg-gray-700 rounded"
          title="New File"
        >
          <Plus className="w-4 h-4 text-gray-400" />
        </button>
      </div>
      
      <div className="flex-1 overflow-auto">
        <div className="p-1">
          <div className="text-xs text-gray-500 uppercase tracking-wide mb-1 px-2">
            {workspaceFolder.split('\\').pop()}
          </div>
          {tree.map((item) => (
            <FileTreeItem key={item.path} item={item} level={0} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default FileTree;
