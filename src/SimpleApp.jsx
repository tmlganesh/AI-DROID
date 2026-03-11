import React, { useState } from 'react';
import { Play, Zap, MessageSquare, FolderOpen, Search, AlertTriangle, Terminal, Menu, X, Plus } from 'lucide-react';

function SimpleVLSIApp() {
  const [sidebarVisible, setSidebarVisible] = useState(true);

  return (
    <div className="h-screen flex flex-col bg-gray-900 text-white overflow-hidden">
      {/* Toolbar */}
      <div className="bg-gray-800 border-b border-gray-700 px-4 py-2 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Zap className="w-6 h-6 text-blue-500" />
            <span className="font-bold text-lg">VLSI Droid</span>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setSidebarVisible(!sidebarVisible)}
              className="p-2 hover:bg-gray-700 rounded"
              title="Toggle Sidebar (Ctrl+B)"
            >
              <Menu className="w-4 h-4" />
            </button>
            
            <button className="flex items-center space-x-1 px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm">
              <FolderOpen className="w-4 h-4" />
              <span>Open Project</span>
            </button>

            <button className="flex items-center space-x-1 px-3 py-1 bg-green-700 hover:bg-green-600 rounded text-sm">
              <Plus className="w-4 h-4" />
              <span>New Project</span>
            </button>
            
            <button className="flex items-center space-x-1 px-3 py-1 bg-blue-600 hover:bg-blue-500 rounded text-sm">
              <span>🔧</span>
              <span>Compile</span>
            </button>
            
            <button className="flex items-center space-x-1 px-3 py-1 bg-green-600 hover:bg-green-500 rounded text-sm">
              <Play className="w-4 h-4" />
              <span>Simulate</span>
            </button>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button className="flex items-center space-x-1 px-3 py-1 bg-blue-600 rounded text-sm">
            <MessageSquare className="w-4 h-4" />
            <span>AI Assistant</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        {sidebarVisible && (
          <div className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col">
            <div className="p-2 border-b border-gray-700 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-300">Explorer</span>
              <button className="p-1 hover:bg-gray-700 rounded" title="New File">
                <Plus className="w-4 h-4 text-gray-400" />
              </button>
            </div>
            
            <div className="flex-1 p-4 text-center text-gray-500">
              <FolderOpen className="w-8 h-8 mx-auto mb-2" />
              <p className="text-sm">No workspace folder selected</p>
              <p className="text-xs mt-1">Click "Open Project" to get started</p>
            </div>
          </div>
        )}

        {/* Editor Area */}
        <div className="flex-1 flex flex-col">
          {/* Welcome Screen */}
          <div className="flex-1 flex items-center justify-center bg-gray-900 text-gray-500">
            <div className="text-center">
              <div className="text-6xl mb-4">⚡</div>
              <h2 className="text-3xl mb-2 font-bold text-white">VLSI Droid</h2>
              <p className="text-xl mb-8 text-blue-400">Professional VLSI Development Environment</p>
              
              <div className="space-y-4">
                <button className="block w-full max-w-md mx-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
                  <div className="flex items-center justify-center space-x-2">
                    <Plus className="w-5 h-5" />
                    <span>Create New Project</span>
                  </div>
                </button>
                
                <button className="block w-full max-w-md mx-auto px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors">
                  <div className="flex items-center justify-center space-x-2">
                    <FolderOpen className="w-5 h-5" />
                    <span>Open Existing Project</span>
                  </div>
                </button>
              </div>
              
              <div className="mt-8 text-sm text-gray-400">
                <p>Ready to build amazing VLSI designs! 🚀</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="bg-gray-800 border-t border-gray-700 px-4 py-1 text-xs text-gray-400 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center space-x-4">
          <span>VLSI Droid v1.0.0</span>
          <span>Ready</span>
        </div>
        <div className="flex items-center space-x-4">
          <span>Ln 1, Col 1</span>
          <span>Verilog</span>
        </div>
      </div>
    </div>
  );
}

export default SimpleVLSIApp;
