import React, { useState } from 'react';
import { GeminiModel } from '../types';
import { KeyIcon, CpuIcon, ZapIcon, BrainIcon, SunIcon, MoonIcon } from './Icons';

interface WelcomeScreenProps {
  onComplete: (apiKey: string, model: GeminiModel) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onComplete, isDarkMode, toggleTheme }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [apiKey, setApiKey] = useState('');
  const [selectedModel, setSelectedModel] = useState<GeminiModel | null>(null);
  const [error, setError] = useState('');

  const handleKeySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim().length < 10) {
      setError('Invalid API Key detected. Security protocol requires a valid key.');
      return;
    }
    setError('');
    setStep(2);
  };

  const handleFinalize = () => {
    if (selectedModel && apiKey) {
      onComplete(apiKey, selectedModel);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden transition-colors duration-300">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl"></div>
      </div>

      <button 
        onClick={toggleTheme}
        className="absolute top-4 right-4 p-3 rounded-full glass-panel hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shadow-sm z-20 text-slate-700 dark:text-slate-300"
      >
        {isDarkMode ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
      </button>

      <div className="w-full max-w-2xl z-10 animate-fade-in">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3 mb-6 bg-white/50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 backdrop-blur-sm shadow-xl shadow-cyan-500/10 dark:shadow-cyan-500/20">
            <CpuIcon className="w-8 h-8 text-cyan-600 dark:text-cyan-400" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-indigo-600 dark:from-cyan-400 dark:to-indigo-400 mb-4 tracking-tight">
            GEMINI NEXUS
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-lg">Initialize neural uplink.</p>
        </div>

        <div className="glass-panel rounded-3xl p-8 md:p-10 shadow-2xl transition-all duration-300">
          {step === 1 ? (
            <div className="space-y-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-cyan-100 dark:bg-cyan-500/20 flex items-center justify-center text-cyan-700 dark:text-cyan-400 font-bold border border-cyan-200 dark:border-cyan-500/30">1</div>
                <h2 className="text-xl font-semibold text-slate-800 dark:text-white">Authentication</h2>
              </div>
              
              <p className="text-slate-600 dark:text-slate-300">
                Please provide your Gemini API security credential to establish the connection.
              </p>

              <form onSubmit={handleKeySubmit} className="space-y-4">
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <KeyIcon className="h-5 w-5 text-slate-400 group-focus-within:text-cyan-600 dark:group-focus-within:text-cyan-400 transition-colors" />
                  </div>
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className="block w-full pl-10 pr-3 py-4 bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all"
                    placeholder="Enter your Gemini API Key"
                    autoFocus
                  />
                </div>
                
                {error && <p className="text-red-500 dark:text-red-400 text-sm">{error}</p>}

                <button
                  type="submit"
                  disabled={!apiKey}
                  className="w-full py-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold rounded-xl transition-all transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-cyan-500/20"
                >
                  Verify Identity
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-700 dark:text-indigo-400 font-bold border border-indigo-200 dark:border-indigo-500/30">2</div>
                <h2 className="text-xl font-semibold text-slate-800 dark:text-white">Select Core Personality</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={() => setSelectedModel(GeminiModel.FLASH)}
                  className={`relative p-6 rounded-2xl border-2 text-left transition-all duration-300 group ${
                    selectedModel === GeminiModel.FLASH
                      ? 'bg-cyan-50 dark:bg-cyan-500/10 border-cyan-500 dark:border-cyan-400 shadow-md'
                      : 'bg-white/50 dark:bg-slate-800/30 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:border-cyan-300 dark:hover:border-cyan-500'
                  }`}
                >
                  <div className="absolute top-4 right-4">
                    <ZapIcon className={`w-6 h-6 ${selectedModel === GeminiModel.FLASH ? 'text-cyan-600 dark:text-cyan-400' : 'text-slate-400 group-hover:text-cyan-500 dark:group-hover:text-cyan-400'}`} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">Flash</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Gemini 2.5 Flash</p>
                  <p className="text-xs text-slate-500 mt-2">Optimized for speed. Perfect for quick tasks.</p>
                </button>

                <button
                  onClick={() => setSelectedModel(GeminiModel.PRO)}
                  className={`relative p-6 rounded-2xl border-2 text-left transition-all duration-300 group ${
                    selectedModel === GeminiModel.PRO
                      ? 'bg-indigo-50 dark:bg-indigo-500/10 border-indigo-500 dark:border-indigo-400 shadow-md'
                      : 'bg-white/50 dark:bg-slate-800/30 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:border-indigo-300 dark:hover:border-indigo-500'
                  }`}
                >
                  <div className="absolute top-4 right-4">
                    <BrainIcon className={`w-6 h-6 ${selectedModel === GeminiModel.PRO ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 group-hover:text-indigo-500 dark:group-hover:text-indigo-400'}`} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">Pro</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Gemini 3.0 Pro</p>
                  <p className="text-xs text-slate-500 mt-2">Deep reasoning. High fidelity.</p>
                </button>
              </div>

              <div className="flex space-x-3 mt-8">
                 <button
                  onClick={() => setStep(1)}
                  className="flex-1 py-3 px-4 bg-transparent border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 font-semibold rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleFinalize}
                  disabled={!selectedModel}
                  className="flex-[2] py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl transition-all transform hover:scale-[1.01] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/20"
                >
                  Initialize System
                </button>
              </div>
            </div>
          )}
        </div>
        
        <div className="mt-8 text-center text-slate-400 dark:text-slate-600 text-xs font-mono">
          SECURE CONNECTION • END-TO-END ENCRYPTED • GOOGLE GENAI
        </div>
      </div>
    </div>
  );
};