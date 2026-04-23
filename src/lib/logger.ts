type LogType = 'info' | 'warn' | 'error' | 'success';

interface LogEntry {
  id: string;
  timestamp: number;
  type: LogType;
  message: string;
}

class DebugLogger {
  private logs: LogEntry[] = [];
  private listeners: ((logs: LogEntry[]) => void)[] = [];

  log(message: string, type: LogType = 'info') {
    const entry: LogEntry = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: Date.now(),
      type,
      message
    };
    this.logs = [entry, ...this.logs].slice(0, 100);
    this.notify();
    
    // Also log to console for browser devtools
    const prefix = `[DEBUG] `;
    if (type === 'error') console.error(prefix + message);
    else if (type === 'warn') console.warn(prefix + message);
    else console.log(prefix + message);
  }

  getLogs() {
    return this.logs;
  }

  subscribe(listener: (logs: LogEntry[]) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l(this.logs));
  }

  clear() {
    this.logs = [];
    this.notify();
  }
}

export const logger = new DebugLogger();
export type { LogEntry, LogType };
