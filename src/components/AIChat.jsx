import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Code, FileText, Lightbulb } from 'lucide-react';

const AIChat = ({ activeFile, onCodeInsert }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setIsLoading(true);

    // Add user message
    const newMessages = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);

    try {
      // Prepare context with current file
      const systemMessage = {
        role: 'system',
        content: `You are a Verilog HDL expert assistant. Help users with Verilog code generation, debugging, and optimization. 
        ${activeFile ? `Current file: ${activeFile.name}\nContent:\n${activeFile.content}` : 'No file currently open.'}`
      };

      const result = await window.electronAPI.aiChat([systemMessage, ...newMessages]);
      
      if (result.success) {
        setMessages(prev => [...prev, { role: 'assistant', content: result.response }]);
      } else {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: `Error: ${result.error}. Please check your API key configuration.`
        }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `Error: ${error.message}`
      }]);
    }

    setIsLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const generateTestbench = () => {
    if (!activeFile) return;
    
    const prompt = `Generate a comprehensive testbench for the following Verilog module:\n\n${activeFile.content}\n\nThe testbench should:\n1. Include $dumpfile("dump.vcd") and $dumpvars for waveform generation\n2. Test all major functionality\n3. Use proper timing and stimulus`;
    setInput(prompt);
  };

  const generateModule = () => {
    const prompt = 'Generate a new Verilog module with the following specifications: ';
    setInput(prompt);
  };

  const extractCode = (text) => {
    const codeBlocks = text.match(/```(?:verilog|v)?\n([\s\S]*?)```/g);
    if (codeBlocks) {
      return codeBlocks.map(block => 
        block.replace(/```(?:verilog|v)?\n/, '').replace(/```$/, '')
      );
    }
    return [];
  };

  const insertCodeFromMessage = (messageContent) => {
    const codes = extractCode(messageContent);
    if (codes.length > 0) {
      onCodeInsert(codes[0]);
    }
  };

  return (
    <div className="h-full flex flex-col bg-gray-800">
      {/* Header */}
      <div className="p-3 border-b border-gray-700">
        <div className="flex items-center space-x-2">
          <Bot className="w-5 h-5 text-blue-400" />
          <span className="font-medium">AI Assistant</span>
        </div>
        
        {/* Quick Actions */}
        <div className="mt-2 flex flex-wrap gap-1">
          <button
            onClick={generateTestbench}
            disabled={!activeFile}
            className="px-2 py-1 text-xs bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 rounded flex items-center space-x-1"
          >
            <FileText className="w-3 h-3" />
            <span>Testbench</span>
          </button>
          <button
            onClick={generateModule}
            className="px-2 py-1 text-xs bg-green-600 hover:bg-green-500 rounded flex items-center space-x-1"
          >
            <Code className="w-3 h-3" />
            <span>New Module</span>
          </button>
          <button
            onClick={() => setInput('Explain this Verilog code and suggest improvements')}
            disabled={!activeFile}
            className="px-2 py-1 text-xs bg-purple-600 hover:bg-purple-500 disabled:bg-gray-600 rounded flex items-center space-x-1"
          >
            <Lightbulb className="w-3 h-3" />
            <span>Explain</span>
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 mt-8">
            <Bot className="w-12 h-12 mx-auto mb-3 text-gray-600" />
            <p className="text-sm">Hello! I'm your Verilog AI assistant.</p>
            <p className="text-xs mt-1">Ask me about HDL design, testbenches, or debugging.</p>
          </div>
        )}
        
        {messages.map((message, index) => (
          <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-3 rounded-lg ${
              message.role === 'user' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-700 text-gray-100'
            }`}>
              <div className="flex items-start space-x-2">
                {message.role === 'assistant' ? (
                  <Bot className="w-4 h-4 mt-0.5 text-blue-400 flex-shrink-0" />
                ) : (
                  <User className="w-4 h-4 mt-0.5 flex-shrink-0" />
                )}
                <div className="flex-1">
                  <pre className="whitespace-pre-wrap text-sm font-sans">
                    {message.content}
                  </pre>
                  {message.role === 'assistant' && extractCode(message.content).length > 0 && (
                    <button
                      onClick={() => insertCodeFromMessage(message.content)}
                      className="mt-2 px-2 py-1 text-xs bg-green-600 hover:bg-green-500 rounded flex items-center space-x-1"
                    >
                      <Code className="w-3 h-3" />
                      <span>Insert Code</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-700 p-3 rounded-lg">
              <div className="flex items-center space-x-2">
                <Bot className="w-4 h-4 text-blue-400" />
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-gray-700">
        <div className="flex space-x-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask about Verilog, request code generation, or get help..."
            className="flex-1 bg-gray-700 text-white rounded-lg px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows="2"
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            className="px-3 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <div className="text-xs text-gray-500 mt-1">
          Press Enter to send, Shift+Enter for new line
        </div>
      </div>
    </div>
  );
};

export default AIChat;
