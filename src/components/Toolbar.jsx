import React from 'react';
import { Play, Save, FolderOpen, Settings, Zap } from 'lucide-react';

const Toolbar = ({ 
  onRun, 
  onSave, 
  onOpenWorkspace, 
  onSettings,
  isRunning = false,
  hasActiveFile = false 
}) => {
  return (
    <div className="bg-gray-800 border-b border-gray-700 px-4 py-2 flex items-center justify-between">
      <div className="flex items-center space-x-4">
        {/* Logo */}
        <div className="flex items-center space-x-2">
          <Zap className="w-6 h-6 text-blue-500" />
          <span className="font-bold text-lg text-white">VLSI Droid</span>
        </div>
        
        {/* Main Actions */}
        <div className="flex items-center space-x-2">
          <button
            onClick={onOpenWorkspace}
            className="flex items-center space-x-1 px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm text-white transition-colors"
            title="Open Workspace Folder"
          >
            <FolderOpen className="w-4 h-4" />
            <span>Open Workspace</span>
          </button>
          
          <button
            onClick={onSave}
            disabled={!hasActiveFile}
            className="flex items-center space-x-1 px-3 py-1 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 disabled:cursor-not-allowed rounded text-sm text-white transition-colors"
            title="Save Current File (Ctrl+S)"
          >
            <Save className="w-4 h-4" />
            <span>Save</span>
          </button>
          
          <button
            onClick={onRun}
            disabled={!hasActiveFile || isRunning}
            className="flex items-center space-x-1 px-3 py-1 bg-green-600 hover:bg-green-500 disabled:bg-gray-600 disabled:cursor-not-allowed rounded text-sm text-white transition-colors"
            title="Run Simulation"
          >
            <Play className="w-4 h-4" />
            <span>{isRunning ? 'Running...' : 'Run'}</span>
          </button>
        </div>
      </div>
      
      {/* Right Side Actions */}
      <div className="flex items-center space-x-2">
        <button
          onClick={onSettings}
          className="p-2 hover:bg-gray-700 rounded text-white transition-colors"
          title="Settings"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Toolbar;
