import React, { useState } from 'react';
import { Terminal, X, Trash2, Plus, MoreHorizontal } from 'lucide-react';

const OutputPanel = ({ isOpen, onClose, outputs = [] }) => {
  const [activeTab, setActiveTab] = useState('problems');
  
  const tabs = [
    { id: 'problems', label: 'Problems', icon: '⚠️' },
    { id: 'output', label: 'Output', icon: '📝' },
    { id: 'terminal', label: 'Terminal', icon: '💻' },
    { id: 'debug', label: 'Debug Console', icon: '🐛' }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'problems':
        return (
          <div className="p-3 text-gray-400 text-sm">
            <p>Problems will appear here when files are analyzed.</p>
          </div>
        );
      case 'output':
        return (
          <div className="p-3 font-mono text-sm text-gray-300">
            {outputs.length === 0 ? (
              <p className="text-gray-500">No output to display</p>
            ) : (
              outputs.map((output, index) => (
                <div key={index} className="mb-2">
                  <div className="text-gray-500 text-xs">
                    [{output.timestamp}] {output.source}
                  </div>
                  <div className={`${
                    output.type === 'error' ? 'text-red-400' :
                    output.type === 'warning' ? 'text-yellow-400' :
                    'text-gray-300'
                  }`}>
                    {output.message}
                  </div>
                </div>
              ))
            )}
          </div>
        );
      case 'terminal':
        return (
          <div className="p-3 font-mono text-sm text-green-400">
            <p>Integrated terminal coming soon...</p>
          </div>
        );
      case 'debug':
        return (
          <div className="p-3 font-mono text-sm text-blue-400">
            <p>Debug console ready for debugging sessions.</p>
          </div>
        );
      default:
        return null;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="bg-gray-900 border-t border-gray-700 flex flex-col h-60">
      {/* Tab bar */}
      <div className="bg-gray-800 border-b border-gray-700 flex items-center justify-between">
        <div className="flex">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-2 text-sm flex items-center space-x-2 border-b-2 ${
                activeTab === tab.id
                  ? 'border-blue-500 text-white bg-gray-900'
                  : 'border-transparent text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
        
        <div className="flex items-center space-x-1 pr-2">
          <button className="p-1 hover:bg-gray-700 rounded">
            <Plus className="w-4 h-4 text-gray-400" />
          </button>
          <button className="p-1 hover:bg-gray-700 rounded">
            <MoreHorizontal className="w-4 h-4 text-gray-400" />
          </button>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-700 rounded"
          >
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        {renderTabContent()}
      </div>
    </div>
  );
};

export default OutputPanel;
