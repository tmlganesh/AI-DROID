import React, { useState, useRef } from 'react';
import { Search, X, RefreshCw, Filter, ChevronDown, ChevronRight, FileText } from 'lucide-react';

const SearchPanel = ({ isOpen, onClose, workspaceFolder, onOpenFile }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [replaceQuery, setReplaceQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [matchCase, setMatchCase] = useState(false);
  const [matchWholeWord, setMatchWholeWord] = useState(false);
  const [useRegex, setUseRegex] = useState(false);
  const [includePattern, setIncludePattern] = useState('*.v,*.sv,*.vhd,*.vhdl');
  const [excludePattern, setExcludePattern] = useState('');
  const [expandedFiles, setExpandedFiles] = useState(new Set());
  const [showReplaceOptions, setShowReplaceOptions] = useState(false);

  const searchInputRef = useRef(null);

  const performSearch = async () => {
    if (!searchQuery.trim() || !workspaceFolder) return;

    setIsLoading(true);
    setSearchResults([]);

    try {
      // Use the grep_search tool for searching
      const result = await window.electronAPI.grepSearch({
        query: searchQuery,
        isRegexp: useRegex,
        includePattern: includePattern || undefined,
        excludePattern: excludePattern || undefined,
        matchCase,
        matchWholeWord
      });

      if (result.success) {
        // Group results by file
        const groupedResults = {};
        result.matches.forEach(match => {
          if (!groupedResults[match.file]) {
            groupedResults[match.file] = {
              file: match.file,
              matches: []
            };
          }
          groupedResults[match.file].matches.push(match);
        });
        
        setSearchResults(Object.values(groupedResults));
      }
    } catch (error) {
      console.error('Search error:', error);
    }

    setIsLoading(false);
  };

  const toggleFileExpansion = (filePath) => {
    const newExpanded = new Set(expandedFiles);
    if (newExpanded.has(filePath)) {
      newExpanded.delete(filePath);
    } else {
      newExpanded.add(filePath);
    }
    setExpandedFiles(newExpanded);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter') {
      performSearch();
    }
  };

  const goToMatch = (filePath, lineNumber) => {
    onOpenFile(filePath, lineNumber);
  };

  if (!isOpen) return null;

  return (
    <div className="w-80 bg-gray-800 border-r border-gray-700 flex flex-col h-full">
      {/* Header */}
      <div className="p-3 border-b border-gray-700">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-white">Search</h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-700 rounded"
          >
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        {/* Search input */}
        <div className="space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-2 top-1/2 transform -translate-y-1/2" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              className="w-full pl-8 pr-3 py-1 bg-gray-700 text-white text-sm rounded border border-gray-600 focus:border-blue-500 outline-none"
            />
          </div>

          {/* Replace input */}
          {showReplaceOptions && (
            <div className="relative">
              <input
                type="text"
                placeholder="Replace"
                value={replaceQuery}
                onChange={(e) => setReplaceQuery(e.target.value)}
                className="w-full pl-3 pr-3 py-1 bg-gray-700 text-white text-sm rounded border border-gray-600 focus:border-blue-500 outline-none"
              />
            </div>
          )}

          {/* Search options */}
          <div className="flex flex-wrap gap-1">
            <button
              onClick={() => setMatchCase(!matchCase)}
              className={`px-2 py-1 text-xs rounded ${
                matchCase ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'
              }`}
              title="Match Case"
            >
              Aa
            </button>
            <button
              onClick={() => setMatchWholeWord(!matchWholeWord)}
              className={`px-2 py-1 text-xs rounded ${
                matchWholeWord ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'
              }`}
              title="Match Whole Word"
            >
              Ab
            </button>
            <button
              onClick={() => setUseRegex(!useRegex)}
              className={`px-2 py-1 text-xs rounded ${
                useRegex ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'
              }`}
              title="Use Regular Expression"
            >
              .*
            </button>
            <button
              onClick={() => setShowReplaceOptions(!showReplaceOptions)}
              className="px-2 py-1 text-xs rounded bg-gray-700 text-gray-300 hover:bg-gray-600"
              title="Toggle Replace"
            >
              ⇄
            </button>
          </div>

          {/* File patterns */}
          <div className="space-y-1">
            <input
              type="text"
              placeholder="files to include"
              value={includePattern}
              onChange={(e) => setIncludePattern(e.target.value)}
              className="w-full px-2 py-1 bg-gray-700 text-white text-xs rounded border border-gray-600 focus:border-blue-500 outline-none"
            />
            <input
              type="text"
              placeholder="files to exclude"
              value={excludePattern}
              onChange={(e) => setExcludePattern(e.target.value)}
              className="w-full px-2 py-1 bg-gray-700 text-white text-xs rounded border border-gray-600 focus:border-blue-500 outline-none"
            />
          </div>

          {/* Search button */}
          <button
            onClick={performSearch}
            disabled={!searchQuery.trim() || isLoading}
            className="w-full px-3 py-1 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 text-white text-sm rounded"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin mx-auto" />
            ) : (
              'Search'
            )}
          </button>
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-auto">
        {searchResults.length === 0 ? (
          <div className="p-3 text-gray-500 text-sm">
            {searchQuery ? 'No results found' : 'Enter search terms above'}
          </div>
        ) : (
          <div className="p-2">
            <div className="text-xs text-gray-400 mb-2">
              {searchResults.reduce((total, file) => total + file.matches.length, 0)} results in {searchResults.length} files
            </div>
            
            {searchResults.map((fileResult) => (
              <div key={fileResult.file} className="mb-2">
                <div
                  className="flex items-center space-x-1 cursor-pointer hover:bg-gray-700 p-1 rounded"
                  onClick={() => toggleFileExpansion(fileResult.file)}
                >
                  {expandedFiles.has(fileResult.file) ? (
                    <ChevronDown className="w-3 h-3 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-3 h-3 text-gray-400" />
                  )}
                  <FileText className="w-3 h-3 text-blue-400" />
                  <span className="text-xs text-white truncate">
                    {fileResult.file.split('\\').pop()}
                  </span>
                  <span className="text-xs text-gray-400">
                    ({fileResult.matches.length})
                  </span>
                </div>
                
                {expandedFiles.has(fileResult.file) && (
                  <div className="ml-4 space-y-1">
                    {fileResult.matches.map((match, index) => (
                      <div
                        key={index}
                        className="cursor-pointer hover:bg-gray-700 p-1 rounded"
                        onClick={() => goToMatch(fileResult.file, match.lineNumber)}
                      >
                        <div className="text-xs text-gray-300">
                          <span className="text-gray-500">
                            {match.lineNumber}:
                          </span>
                          <span className="ml-1">
                            {match.text.trim()}
                          </span>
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

export default SearchPanel;
