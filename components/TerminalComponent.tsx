
import React, { useEffect, useRef } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import { FileSystemService } from '../services/fileSystem.ts';

interface Props {
  fs: FileSystemService;
  onCommand: (cmd: string) => void;
  className?: string;
  externalOutput?: string | null;
}

const TerminalComponent: React.FC<Props> = ({ fs, onCommand, className, externalOutput }) => {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<Terminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const commandRef = useRef('');

  useEffect(() => {
    if (!terminalRef.current) return;

    // Initialize terminal
    const term = new Terminal({
      cursorBlink: true,
      fontSize: 15,
      fontFamily: '"JetBrains Mono", Consolas, monospace',
      lineHeight: 1.2,
      theme: {
        background: '#0d1117', // Darker Github-like background
        foreground: '#c9d1d9',
        cursor: '#58a6ff',
        selectionBackground: 'rgba(88, 166, 255, 0.3)',
        black: '#484f58',
        red: '#ff7b72',
        green: '#3fb950',
        yellow: '#d29922',
        blue: '#58a6ff',
        magenta: '#bc8cff',
        cyan: '#39c5cf',
        white: '#b1bac4',
        brightBlack: '#6e7681',
        brightRed: '#ffa198',
        brightGreen: '#56d364',
        brightYellow: '#e3b341',
        brightBlue: '#79c0ff',
        brightMagenta: '#d2a8ff',
        brightCyan: '#56d4dd',
        brightWhite: '#f0f6fc',
      },
      rows: 30, // Default start rows, fitAddon will adjust
      cols: 80
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);

    term.open(terminalRef.current);
    
    // Small delay to ensure container is rendered before fitting
    setTimeout(() => {
        fitAddon.fit();
    }, 10);
    
    xtermRef.current = term;
    fitAddonRef.current = fitAddon;

    term.writeln('Linux Tutor Terminal v1.0');
    term.writeln('Type "help" to see available commands.\r\n');
    prompt(term);

    // Handle input
    term.onData(e => {
      switch (e) {
        case '\r': // Enter
          term.write('\r\n');
          const cmd = commandRef.current.trim();
          if (cmd.length > 0) {
             handleCommand(cmd, term);
          } else {
             prompt(term);
          }
          commandRef.current = '';
          break;
        case '\u007F': // Backspace
          if (commandRef.current.length > 0) {
            term.write('\b \b');
            commandRef.current = commandRef.current.slice(0, -1);
          }
          break;
        case '\u0003': // Ctrl+C
          term.write('^C\r\n');
          commandRef.current = '';
          prompt(term);
          break;
        default:
          // Printable characters
          if (e >= String.fromCharCode(0x20) && e <= String.fromCharCode(0x7e)) {
            commandRef.current += e;
            term.write(e);
          }
      }
    });

    // Resize observer to refit terminal when container changes
    const resizeObserver = new ResizeObserver(() => {
       // Debounce resize
       window.requestAnimationFrame(() => {
           fitAddon.fit();
       });
    });
    resizeObserver.observe(terminalRef.current);

    return () => {
      term.dispose();
      resizeObserver.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
      if (externalOutput && xtermRef.current) {
          xtermRef.current.writeln(`\r\n\x1b[33mAI:\x1b[0m ${externalOutput}`);
          prompt(xtermRef.current);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalOutput]);


  const prompt = (term: Terminal) => {
    term.write(fs.getPrompt());
  };

  const handleCommand = (cmd: string, term: Terminal) => {
    onCommand(cmd);
    const output = fs.executeCommand(cmd);

    if (output === '__CLEAR__') {
        term.clear();
    } else if (output) {
        term.writeln(output);
    }
    prompt(term);
  };

  return (
    <div className={`h-full w-full overflow-hidden ${className}`}>
      <div ref={terminalRef} className="h-full w-full" />
    </div>
  );
};

export default TerminalComponent;
