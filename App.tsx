import React, { useState, useEffect } from 'react';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ChatScreen } from './components/ChatScreen';
import { geminiService } from './services/geminiService';
import { GeminiModel } from './types';

const App: React.FC = () => {
  const [config, setConfig] = useState<{ apiKey: string; model: GeminiModel } | null>(null);
  
  // Theme state initialization from localStorage
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    // Default to dark mode if no preference saved, or if saved is 'dark'
    return savedTheme === 'light' ? false : true;
  });

  // Apply theme class to html element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  const handleSetupComplete = (apiKey: string, model: GeminiModel) => {
    geminiService.initialize(apiKey, model);
    setConfig({ apiKey, model });
  };

  const handleReset = () => {
    // We reload to clear the service instance and internal state completely
    window.location.reload();
  };

  return (
    <div className="min-h-screen font-sans text-slate-900 dark:text-slate-200">
      {!config ? (
        <WelcomeScreen onComplete={handleSetupComplete} isDarkMode={isDarkMode} toggleTheme={toggleTheme} />
      ) : (
        <ChatScreen model={config.model} onReset={handleReset} isDarkMode={isDarkMode} toggleTheme={toggleTheme} />
      )}
    </div>
  );
};

export default App;