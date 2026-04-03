"use client";

import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send, File, Bot, User } from 'lucide-react';
import { Message, UploadedFile, sendMessage } from '../lib/api';
import FileUploader from './FileUploader';

export default function ChatWindow() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState(() => Math.random().toString(36).substring(7));
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await sendMessage(userMessage.content, sessionId);
      setMessages((prev) => [...prev, response]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'assistant',
          content: 'Sorry, I encountered an error. Please try again.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileUpload = (file: UploadedFile) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: `Uploaded file: ${file.filename}`,
      sources: [file.url],
    };
    setMessages((prev) => [...prev, userMessage]);
    
    // Simulate assistant acknowledging file upload (in reality, depends on backend integration behavior)
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `I've received ${file.filename}. What would you like to know about it?`,
        },
      ]);
    }, 500);
  };

  return (
    <div className="flex flex-col h-full bg-gray-900 border-x border-gray-800 max-w-4xl mx-auto shadow-2xl">
      {/* Header */}
      <div className="sticky top-0 z-10 p-4 bg-gray-900/80 backdrop-blur-md border-b border-gray-800 flex items-center justify-between">
        <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
          AI Assistant
        </h1>
        <div className="text-xs text-gray-500 font-mono">Session: {sessionId}</div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-500 space-y-4">
            <Bot className="w-16 h-16 opacity-50" />
            <p>How can I help you today?</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex space-x-4 ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-5 h-5 text-white" />
                </div>
              )}
              
              <div
                className={`max-w-[80%] rounded-2xl px-5 py-3 ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white rounded-tr-sm'
                    : 'bg-gray-800 text-gray-100 rounded-tl-sm border border-gray-700'
                }`}
              >
                <div className="prose prose-invert max-w-none text-sm">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
                
                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-700/50 flex gap-2 overflow-x-auto">
                    {msg.sources.map((source, idx) => (
                      <a
                        key={idx}
                        href={source}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center space-x-1 text-xs bg-gray-900/50 hover:bg-gray-700 px-2 py-1 rounded border border-gray-700"
                      >
                        <File className="w-3 h-3 text-blue-400" />
                        <span className="truncate max-w-[150px]">Document</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-gray-300" />
                </div>
              )}
            </div>
          ))
        )}
        {isLoading && (
          <div className="flex space-x-4 justify-start">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center flex-shrink-0">
              <Bot className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div className="bg-gray-800 text-gray-100 px-5 py-4 rounded-2xl rounded-tl-sm border border-gray-700 flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-gray-500 animate-bounce" />
              <div className="w-2 h-2 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '0.2s' }} />
              <div className="w-2 h-2 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '0.4s' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-gray-900 border-t border-gray-800 relative">
        <form
          onSubmit={handleSend}
          className="relative flex items-end bg-gray-950 rounded-xl border border-gray-700 shadow-inner p-2 focus-within:ring-1 focus-within:ring-blue-500 transition-shadow"
        >
          <div className="relative flex items-center justify-center px-1">
            <FileUploader sessionId={sessionId} onUploadSuccess={handleFileUpload} />
          </div>

          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message the AI Assistant..."
            className="flex-1 max-h-48 min-h-[44px] bg-transparent border-0 focus:ring-0 text-white resize-none py-3 px-3 m-0"
            rows={1}
          />
          
          <div className="flex justify-end p-1">
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              className="p-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50 disabled:bg-gray-700 transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </form>
        <div className="text-center mt-2 text-xs text-gray-600">
          AI generated content may be inaccurate
        </div>
      </div>
    </div>
  );
}
