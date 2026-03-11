import React from 'react';
import { AlertTriangle, X, FileText, ChevronRight, ChevronDown } from 'lucide-react';

const ProblemsPanel = ({ isOpen, onClose, problems, onGoToProblem }) => {
  const [expandedFiles, setExpandedFiles] = React.useState(new Set());

  const errorCount = problems.filter(p => p.severity === 'error').length;
  const warningCount = problems.filter(p => p.severity === 'warning').length;
  const infoCount = problems.filter(p => p.severity === 'info').length;

  // Group problems by file
  const problemsByFile = problems.reduce((acc, problem) => {
    if (!acc[problem.file]) {
      acc[problem.file] = [];
    }
    acc[problem.file].push(problem);
    return acc;
  }, {});

  const toggleFileExpansion = (filePath) => {
    const newExpanded = new Set(expandedFiles);
    if (newExpanded.has(filePath)) {
      newExpanded.delete(filePath);
    } else {
      newExpanded.add(filePath);
    }
    setExpandedFiles(newExpanded);
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'error':
        return <div className="w-3 h-3 rounded-full bg-red-500 flex items-center justify-center">
          <span className="text-white text-xs">×</span>
        </div>;
      case 'warning':
        return <AlertTriangle className="w-3 h-3 text-yellow-500" />;
      case 'info':
        return <div className="w-3 h-3 rounded-full bg-blue-500 flex items-center justify-center">
          <span className="text-white text-xs">i</span>
        </div>;
      default:
        return null;
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'error': return 'text-red-400';
      case 'warning': return 'text-yellow-400';
      case 'info': return 'text-blue-400';
      default: return 'text-gray-400';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="w-80 bg-gray-800 border-r border-gray-700 flex flex-col h-full">
      {/* Header */}
      <div className="p-3 border-b border-gray-700">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-white">Problems</h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-700 rounded"
          >
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        {/* Summary */}
        <div className="flex items-center space-x-4 text-xs">
          {errorCount > 0 && (
            <div className="flex items-center space-x-1 text-red-400">
              <div className="w-3 h-3 rounded-full bg-red-500 flex items-center justify-center">
                <span className="text-white text-xs">×</span>
              </div>
              <span>{errorCount}</span>
            </div>
          )}
          {warningCount > 0 && (
            <div className="flex items-center space-x-1 text-yellow-400">
              <AlertTriangle className="w-3 h-3" />
              <span>{warningCount}</span>
            </div>
          )}
          {infoCount > 0 && (
            <div className="flex items-center space-x-1 text-blue-400">
              <div className="w-3 h-3 rounded-full bg-blue-500 flex items-center justify-center">
                <span className="text-white text-xs">i</span>
              </div>
              <span>{infoCount}</span>
            </div>
          )}
          {problems.length === 0 && (
            <span className="text-gray-500">No problems</span>
          )}
        </div>
      </div>

      {/* Problems list */}
      <div className="flex-1 overflow-auto">
        {problems.length === 0 ? (
          <div className="p-3 text-center text-gray-500 text-sm">
            <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-gray-600" />
            <p>No problems detected</p>
          </div>
        ) : (
          <div className="p-2">
            {Object.entries(problemsByFile).map(([filePath, fileProblems]) => (
              <div key={filePath} className="mb-2">
                <div
                  className="flex items-center space-x-1 cursor-pointer hover:bg-gray-700 p-1 rounded"
                  onClick={() => toggleFileExpansion(filePath)}
                >
                  {expandedFiles.has(filePath) ? (
                    <ChevronDown className="w-3 h-3 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-3 h-3 text-gray-400" />
                  )}
                  <FileText className="w-3 h-3 text-blue-400" />
                  <span className="text-xs text-white truncate flex-1">
                    {filePath.split('\\').pop()}
                  </span>
                  <span className="text-xs text-gray-400">
                    ({fileProblems.length})
                  </span>
                </div>

                {expandedFiles.has(filePath) && (
                  <div className="ml-4 space-y-1">
                    {fileProblems.map((problem, index) => (
                      <div
                        key={index}
                        className="cursor-pointer hover:bg-gray-700 p-2 rounded"
                        onClick={() => onGoToProblem(problem)}
                      >
                        <div className="flex items-start space-x-2">
                          {getSeverityIcon(problem.severity)}
                          <div className="flex-1 min-w-0">
                            <div className={`text-xs ${getSeverityColor(problem.severity)}`}>
                              {problem.message}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              Ln {problem.line}, Col {problem.column}
                              {problem.source && ` • ${problem.source}`}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProblemsPanel;
