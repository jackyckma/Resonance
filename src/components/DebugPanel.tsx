import React, { useState, useEffect, useRef } from 'react';
import { logger, LogEntry } from '../lib/logger';
import { Terminal, Trash2, X, ChevronDown, ChevronUp } from 'lucide-react';

const DebugPanel: React.FC = () => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return logger.subscribe((newLogs) => {
      setLogs(newLogs);
    });
  }, []);

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 bg-[#1A1A1A] text-white p-3 rounded-full shadow-2xl z-[100] hover:scale-110 transition-all flex items-center gap-2 group"
      >
        <Terminal className="w-5 h-5" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-24 transition-all duration-300 text-[10px] uppercase tracking-widest font-bold">Debug Console</span>
      </button>
    );
  }

  return (
    <div className={`fixed bottom-4 right-4 bg-[#1A1A1A] text-white rounded-lg shadow-2xl z-[100] flex flex-col font-mono border border-white/10 transition-all duration-300 ${isExpanded ? 'w-[600px] h-[500px]' : 'w-[400px] h-[300px]'}`}>
      <div className="flex items-center justify-between p-3 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-[#F27D26]" />
          <span className="text-[10px] uppercase tracking-widest font-bold">Debug Logs</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => setIsExpanded(!isExpanded)} className="opacity-40 hover:opacity-100 transition-opacity">
            {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
          <button onClick={() => logger.clear()} className="opacity-40 hover:opacity-100 transition-opacity">
            <Trash2 className="w-4 h-4" />
          </button>
          <button onClick={() => setIsOpen(false)} className="opacity-40 hover:opacity-100 transition-opacity">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-3 text-[11px] space-y-1.5 custom-scrollbar bg-black/20"
      >
        {logs.length === 0 ? (
          <div className="opacity-20 italic">No logs recorded...</div>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="flex gap-3 leading-relaxed animate-in fade-in slide-in-from-left-2 duration-300">
              <span className="opacity-30 shrink-0">[{new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}]</span>
              <span className={`break-all ${
                log.type === 'error' ? 'text-red-400' : 
                log.type === 'warn' ? 'text-yellow-400' : 
                log.type === 'success' ? 'text-green-400' : 
                'text-white/70'
              }`}>
                {log.message}
              </span>
            </div>
          )).reverse()
        )}
      </div>
    </div>
  );
};

export default DebugPanel;
