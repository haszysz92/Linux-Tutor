import { INITIAL_FILESYSTEM } from '../constants';
import { FileSystemNode } from '../types';

export class FileSystemService {
  private fs: Record<string, FileSystemNode>;
  private currentPath: string;
  private user: string;

  constructor() {
    // Deep copy initial state
    this.fs = JSON.parse(JSON.stringify(INITIAL_FILESYSTEM));
    this.currentPath = '/home/user';
    this.user = 'user';
  }

  public getCurrentPath(): string {
    return this.currentPath;
  }

  public getPrompt(): string {
    let displayPath = this.currentPath;
    if (displayPath.startsWith('/home/user')) {
      displayPath = displayPath.replace('/home/user', '~');
    }
    return `\r\n\x1b[1;32m${this.user}@linux\x1b[0m:\x1b[1;34m${displayPath}\x1b[0m$ `;
  }

  private resolvePath(pathStr: string): string {
    if (pathStr === '/') return '/';
    if (pathStr === '~') return '/home/user';
    
    let targetPath = pathStr.startsWith('/') 
      ? pathStr 
      : `${this.currentPath === '/' ? '' : this.currentPath}/${pathStr}`;
      
    // Handle .. and .
    const parts = targetPath.split('/').filter(Boolean);
    const resolvedParts: string[] = [];
    
    for (const part of parts) {
      if (part === '..') {
        resolvedParts.pop();
      } else if (part === '.') {
        continue;
      } else {
        resolvedParts.push(part);
      }
    }
    
    return '/' + resolvedParts.join('/');
  }

  public executeCommand(input: string): string {
    const trimmed = input.trim();
    if (!trimmed) return '';

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0];
    const args = parts.slice(1);

    switch (cmd) {
      case 'pwd':
        return this.currentPath;
      
      case 'ls': {
        // Simple ls support for now (no flags or args)
        const node = this.fs[this.currentPath];
        if (!node || node.type !== 'dir' || !Array.isArray(node.contents)) {
          return 'Error: Cannot list directory';
        }
        // Coloring: dirs blue, files white
        const output = node.contents.map(name => {
          const fullPath = this.currentPath === '/' ? `/${name}` : `${this.currentPath}/${name}`;
          const isDir = this.fs[fullPath]?.type === 'dir';
          return isDir ? `\x1b[1;34m${name}\x1b[0m` : name;
        });
        return output.join('  ');
      }

      case 'cd': {
        const target = args[0] || '~';
        const newPath = this.resolvePath(target);
        
        if (this.fs[newPath] && this.fs[newPath].type === 'dir') {
          this.currentPath = newPath;
          return '';
        }
        return `cd: ${target}: No such file or directory`;
      }

      case 'mkdir': {
        if (!args[0]) return 'mkdir: missing operand';
        const name = args[0];
        const newPath = this.currentPath === '/' ? `/${name}` : `${this.currentPath}/${name}`;
        
        if (this.fs[newPath]) return `mkdir: cannot create directory '${name}': File exists`;
        
        // Add to parent contents
        const parent = this.fs[this.currentPath];
        if (parent && Array.isArray(parent.contents)) {
            parent.contents.push(name);
            this.fs[newPath] = { type: 'dir', contents: [] };
            return '';
        }
        return 'mkdir: error';
      }

      case 'touch': {
        if (!args[0]) return 'touch: missing operand';
        const name = args[0];
        const newPath = this.currentPath === '/' ? `/${name}` : `${this.currentPath}/${name}`;
        
        if (!this.fs[newPath]) {
             const parent = this.fs[this.currentPath];
             if (parent && Array.isArray(parent.contents)) {
                 parent.contents.push(name);
                 this.fs[newPath] = { type: 'file', contents: '' };
             }
        }
        return '';
      }

      case 'rm': {
        if (!args[0]) return 'rm: missing operand';
        const name = args[0];
        const targetPath = this.currentPath === '/' ? `/${name}` : `${this.currentPath}/${name}`;
        
        if (!this.fs[targetPath]) return `rm: cannot remove '${name}': No such file or directory`;
        
        // Remove from parent
        const parent = this.fs[this.currentPath];
        if (parent && Array.isArray(parent.contents)) {
            parent.contents = parent.contents.filter(c => c !== name);
            delete this.fs[targetPath];
        }
        return '';
      }
      
      case 'cat': {
        if (!args[0]) return 'cat: missing operand';
        const name = args[0];
        const targetPath = this.currentPath === '/' ? `/${name}` : `${this.currentPath}/${name}`;
        const file = this.fs[targetPath];
        
        if (!file) return `cat: ${name}: No such file or directory`;
        if (file.type === 'dir') return `cat: ${name}: Is a directory`;
        
        return file.contents as string;
      }

      case 'echo':
        return args.join(' ');

      case 'whoami':
        return this.user;

      case 'date':
        return new Date().toString();
        
      case 'help':
        return 'Available commands: pwd, ls, cd, mkdir, touch, rm, cat, echo, clear, whoami, date, help';

      case 'clear':
        return '__CLEAR__'; // Signal to terminal component

      default:
        return `${cmd}: command not found`;
    }
  }
}