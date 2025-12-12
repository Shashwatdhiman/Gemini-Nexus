import React, { useState, useRef, useEffect } from 'react';
import { Message, GeminiModel } from '../types';
import { geminiService } from '../services/geminiService';
import { MessageBubble } from './MessageBubble';
import { SendIcon, RefreshCwIcon, LoaderIcon, BotIcon, SunIcon, MoonIcon, StopIcon } from './Icons';

interface ChatScreenProps {
  model: GeminiModel;
  onReset: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({ model, onReset, isDarkMode, toggleTheme }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      text: `System online. I am running on **${model}**. How may I assist you today?`,
      timestamp: Date.now(),
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      // Toggle Theme: Ctrl + / (or Cmd + /)
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        toggleTheme();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [toggleTheme]);

  const stopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsThinking(false);
    }
  };

  const handleSend = async () => {
    if (!inputValue.trim() || isThinking) return;

    const userText = inputValue.trim();
    setInputValue('');
    
    // Reset height of textarea
    if (inputRef.current) {
        inputRef.current.style.height = 'auto';
    }

    const newMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: userText,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, newMessage]);
    setIsThinking(true);
    
    // Create new abort controller for this request
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      const stream = geminiService.sendMessageStream(userText);
      
      let accumulatedText = '';
      let isFirstChunk = true;
      const botMsgId = (Date.now() + 1).toString();

      for await (const chunk of stream) {
        // Check if stopped
        if (abortController.signal.aborted) {
          break;
        }

        accumulatedText += chunk;
        
        if (isFirstChunk) {
            // First chunk received: Remove loading state (spinner) but keep isThinking true for "Stop" button
            isFirstChunk = false;
            
            const initialBotMessage: Message = {
                id: botMsgId,
                role: 'model',
                text: accumulatedText,
                timestamp: Date.now(),
            };
            setMessages(prev => [...prev, initialBotMessage]);
        } else {
            // Subsequent chunks: Update the existing message
            setMessages(prev => prev.map(msg => 
                msg.id === botMsgId ? { ...msg, text: accumulatedText } : msg
            ));
        }
      }
    } catch (error: any) {
      console.error(error);
      if (!abortController.signal.aborted) {
         let errorText = "**Connection Error:** The request failed. Please check your network.";
         const errorMessage = error.message || error.toString();

         if (errorMessage.includes('429')) {
             errorText = "⚠️ **Rate Limit Exceeded (429)**\n\nYou are sending requests too quickly for the **" + (model === GeminiModel.PRO ? "Pro" : "Flash") + "** model.\n\n*Suggestion: Wait a moment before retrying, or switch to the Flash model for higher rate limits.*";
         } else if (errorMessage.includes('503')) {
             errorText = "**Service Unavailable:** The Gemini service is currently overloaded. Please try again later.";
         } else if (errorMessage.includes('API key')) {
             errorText = "**Authentication Failed:** Please check that your API key is valid.";
         }

         const errorMsg: Message = {
            id: (Date.now() + 1).toString(),
            role: 'model',
            text: errorText,
            timestamp: Date.now(),
         };
         setMessages(prev => [...prev, errorMsg]);
      }
    } finally {
      setIsThinking(false);
      abortControllerRef.current = null;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const adjustTextareaHeight = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setInputValue(e.target.value);
      e.target.style.height = 'auto';
      e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
  };

  return (
    <div className="flex flex-col h-screen max-w-5xl mx-auto relative transition-colors duration-300">
      {/* Header */}
      <header className="flex items-center justify-between p-4 md:p-6 border-b border-slate-200 dark:border-slate-700/50 bg-white/80 dark:bg-slate-900/50 backdrop-blur-md z-10 sticky top-0">
        <div className="flex items-center space-x-3">
          <div className={`w-2 h-2 rounded-full ${isThinking ? 'bg-cyan-500 animate-pulse' : 'bg-green-500'}`}></div>
          <h1 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-600 to-indigo-600 dark:from-cyan-400 dark:to-indigo-400">
            GEMINI NEXUS
          </h1>
          <span className="text-xs px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-mono border border-slate-200 dark:border-slate-700">
            {model === GeminiModel.FLASH ? 'FLASH' : 'PRO'}
          </span>
        </div>
        <div className="flex items-center gap-2">
            <button 
                onClick={toggleTheme}
                className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                title="Toggle Theme (Ctrl + /)"
            >
                {isDarkMode ? <SunIcon className="w-4 h-4" /> : <MoonIcon className="w-4 h-4" />}
            </button>
            <button 
            onClick={onReset}
            className="p-2 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-2 text-sm"
            title="Reset Session"
            >
            <span className="hidden md:inline">End Session</span>
            <RefreshCwIcon className="w-4 h-4" />
            </button>
        </div>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-2">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} isDarkMode={isDarkMode} />
        ))}
        
        {isThinking && (
          // Only show the spinner if we haven't started streaming the actual message bubble yet (i.e., in the initial fetch latency)
          // We check this by looking at the last message. If it's from user, we are waiting for first chunk.
          messages[messages.length - 1].role === 'user' && (
            <div className="flex justify-start w-full animate-fade-in">
               <div className="flex flex-row max-w-[85%] md:max-w-[70%]">
                   <div className="flex-shrink-0 h-8 w-8 rounded-full bg-gradient-to-br from-cyan-500 to-teal-600 mr-3 flex items-center justify-center mt-1">
                      <BotIcon className="h-5 w-5 text-white" />
                   </div>
                   <div className="glass-panel px-5 py-4 rounded-2xl rounded-tl-sm flex items-center space-x-2">
                      <LoaderIcon className="w-4 h-4 text-cyan-600 dark:text-cyan-400 animate-spin" />
                      <span className="text-sm text-slate-600 dark:text-slate-400">Processing...</span>
                   </div>
               </div>
            </div>
          )
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 md:p-6 bg-gradient-to-t from-slate-50 via-slate-50 to-transparent dark:from-slate-900 dark:via-slate-900">
        <div className="glass-panel rounded-2xl p-2 flex items-end shadow-lg ring-1 ring-black/5 dark:ring-white/10 focus-within:ring-cyan-500/50 transition-all bg-white dark:bg-transparent">
          <textarea
            ref={inputRef}
            rows={1}
            value={inputValue}
            onChange={adjustTextareaHeight}
            onKeyDown={handleKeyDown}
            placeholder="Transmit data to Nexus..."
            className="w-full bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 px-4 py-3 focus:outline-none resize-none max-h-[200px] rounded-xl"
            style={{ minHeight: '44px' }}
            disabled={isThinking}
          />
          {isThinking ? (
            <button
              onClick={stopGeneration}
              className="mb-1 mr-1 p-3 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-all shadow-lg animate-pulse"
              title="Stop Generating"
            >
              <StopIcon className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={handleSend}
              disabled={!inputValue.trim()}
              className="mb-1 mr-1 p-3 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              <SendIcon className="w-5 h-5" />
            </button>
          )}
        </div>
        <div className="text-center mt-2 flex justify-between items-center px-2">
           <span className="text-[10px] text-slate-400 dark:text-slate-600">
             Ctrl + / to toggle theme
           </span>
           <span className="text-[10px] text-slate-500 dark:text-slate-600">
             Gemini may display inaccurate info.
           </span>
        </div>
      </div>
    </div>
  );
};