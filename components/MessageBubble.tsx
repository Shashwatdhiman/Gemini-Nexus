import React, { useState, memo } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus, vs } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Message } from '../types';
import { UserIcon, BotIcon, CopyIcon, CheckIcon } from './Icons';
import remarkGfm from 'remark-gfm';
import mermaid from 'mermaid';

interface MessageBubbleProps {
  message: Message;
  isDarkMode?: boolean;
}

const CodeBlock = ({ language, children, isDarkMode }: { language: string, children: string, isDarkMode: boolean }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(children);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group my-4 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
      <div className="absolute right-2 top-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={handleCopy}
          className="p-1.5 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
          title="Copy code"
        >
          {copied ? <CheckIcon className="w-4 h-4 text-green-500" /> : <CopyIcon className="w-4 h-4" />}
        </button>
      </div>
      <SyntaxHighlighter
        language={language}
        style={isDarkMode ? vscDarkPlus : vs}
        customStyle={{
          margin: 0,
          padding: '1.5rem',
          backgroundColor: isDarkMode ? '#0f172a' : '#f8fafc', // slate-900 : slate-50
          fontSize: '0.9rem',
          lineHeight: '1.5',
        }}
        wrapLongLines={true}
      >
        {children}
      </SyntaxHighlighter>
    </div>
  );
};

const MermaidBlock = ({ chart, isDarkMode }: { chart: string, isDarkMode: boolean }) => {
  const [svg, setSvg] = useState('');

  React.useEffect(() => {
    mermaid.initialize({
      startOnLoad: true,
      theme: isDarkMode ? 'dark' : 'default',
      securityLevel: 'loose',
    });

    const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;

    mermaid.render(id, chart).then(({ svg }) => {
      setSvg(svg);
    }).catch((error) => {
      console.error('Mermaid rendering error:', error);
      // Keep previous SVG or show error if needed, but usually better to fail silently or show raw text
    });
  }, [chart, isDarkMode]);

  return (
    <div className="my-4 flex justify-center overflow-x-auto bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-700" dangerouslySetInnerHTML={{ __html: svg }} />
  );
};

const MessageBubbleComponent: React.FC<MessageBubbleProps> = ({ message, isDarkMode = true }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[90%] md:max-w-[75%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Avatar */}
        <div className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center mt-1 ${isUser
            ? 'bg-gradient-to-br from-blue-500 to-indigo-600 ml-3'
            : 'bg-gradient-to-br from-cyan-500 to-teal-600 mr-3'
          }`}>
          {isUser ? <UserIcon className="h-5 w-5 text-white" /> : <BotIcon className="h-5 w-5 text-white" />}
        </div>

        {/* Bubble */}
        <div className={`relative px-5 py-4 rounded-2xl shadow-sm overflow-hidden ${isUser
            ? 'bg-indigo-600 text-white rounded-tr-sm'
            : 'glass-panel text-slate-800 dark:text-slate-200 rounded-tl-sm'
          }`}>
          <div className={`text-sm md:text-base leading-relaxed break-words ${!isUser ? 'prose prose-sm max-w-none dark:prose-invert prose-p:leading-relaxed prose-pre:p-0 prose-pre:bg-transparent prose-pre:border-none prose-pre:my-0' : ''}`}>
            {isUser ? (
              <span className="whitespace-pre-wrap">{message.text}</span>
            ) : (
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  // Explicitly typing props as any to resolve 'inline' property does not exist error
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || '');
                    const language = match ? match[1] : '';

                    if (!inline && language === 'mermaid') {
                      return <MermaidBlock chart={String(children).replace(/\n$/, '')} isDarkMode={isDarkMode} />;
                    }

                    return !inline && match ? (
                      <CodeBlock language={language} isDarkMode={isDarkMode}>
                        {String(children).replace(/\n$/, '')}
                      </CodeBlock>
                    ) : (
                      <code className={`${className} bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 rounded text-slate-800 dark:text-slate-200 font-mono text-sm`} {...props}>
                        {children}
                      </code>
                    );
                  }
                }}
              >
                {message.text}
              </ReactMarkdown>
            )}
          </div>

          {/* Timestamp or Footer */}
          <div className={`text-[10px] mt-2 opacity-60 font-mono ${isUser ? 'text-right' : 'text-left'}`}>
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      </div>
    </div>
  );
};

export const MessageBubble = memo(MessageBubbleComponent);