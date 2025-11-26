import { Course, FileSystemNode, Achievement } from './types';

export const INITIAL_FILESYSTEM: Record<string, FileSystemNode> = {
  '/': { type: 'dir', contents: ['home', 'etc', 'var', 'usr', 'bin'] },
  '/home': { type: 'dir', contents: ['user'] },
  '/home/user': { type: 'dir', contents: ['Documents', 'Downloads', 'Pictures', 'notes.txt'] },
  '/home/user/Documents': { type: 'dir', contents: ['project.txt', 'todo.md'] },
  '/home/user/Downloads': { type: 'dir', contents: ['installer.sh'] },
  '/home/user/Pictures': { type: 'dir', contents: ['me.jpg'] },
  '/home/user/notes.txt': { type: 'file', contents: 'Remember to learn Linux commands!' },
  '/home/user/Documents/project.txt': { type: 'file', contents: 'Project Alpha: In progress.' },
  '/home/user/Documents/todo.md': { type: 'file', contents: '- Learn ls\n- Learn cd\n- Learn pwd' },
};

export const COURSES: Course[] = [
  {
    id: 'basics',
    title: 'Podstawy Linuxa',
    icon: '🐧',
    description: 'Naucz się podstawowych komend Linux',
    lessons: [
      {
        id: 'basics-1',
        title: 'Nawigacja w systemie plików',
        description: 'Poznaj komendy pwd, ls, cd',
        difficulty: 'beginner',
        commands: ['pwd', 'ls', 'cd'],
        content: `
# Nawigacja w terminalu

Terminal to tekstowy interfejs do komunikacji z systemem.
Aby sprawnie się w nim poruszać, musisz znać trzy podstawowe komendy:

1. **pwd** (Print Working Directory) - pokazuje gdzie jesteś.
2. **ls** (List) - pokazuje co znajduje się w obecnym katalogu.
3. **cd** (Change Directory) - pozwala zmienić katalog.
        `,
        steps: [
          { order: 1, instruction: "Sprawdź obecną lokalizację", command: "pwd", hint: "Wpisz 'pwd' i naciśnij Enter" },
          { order: 2, instruction: "Wyświetl zawartość katalogu", command: "ls", hint: "Wpisz 'ls' i naciśnij Enter" },
          { order: 3, instruction: "Wejdź do katalogu Documents", command: "cd Documents", hint: "Wpisz 'cd Documents'" },
          { order: 4, instruction: "Wróć do katalogu domowego", command: "cd ..", hint: "Wpisz 'cd ..' aby wyjść poziom wyżej" }
        ],
        quiz: [
          {
            question: "Która komenda wyświetla obecny katalog?",
            options: ["ls", "pwd", "cd", "dir"],
            correct: 1,
            explanation: "'pwd' to skrót od Print Working Directory."
          },
          {
            question: "Jak wyświetlić listę plików?",
            options: ["show", "list", "ls", "pliki"],
            correct: 2,
            explanation: "'ls' to standardowa komenda do listowania plików."
          }
        ]
      },
      {
        id: 'basics-2',
        title: 'Tworzenie i usuwanie',
        description: 'Zarządzanie plikami i folderami',
        difficulty: 'beginner',
        commands: ['mkdir', 'touch', 'rm'],
        content: `
# Tworzenie plików i folderów

Teraz nauczymy się tworzyć nowe rzeczy.

- **mkdir** (Make Directory) - tworzy nowy folder.
- **touch** - tworzy pusty plik (lub aktualizuje czas dostępu).
- **rm** (Remove) - usuwa pliki. Uważaj z tą komendą!
        `,
        steps: [
          { order: 1, instruction: "Stwórz nowy folder 'test_dir'", command: "mkdir test_dir", hint: "mkdir test_dir" },
          { order: 2, instruction: "Wejdź do nowego folderu", command: "cd test_dir", hint: "cd test_dir" },
          { order: 3, instruction: "Stwórz plik 'data.txt'", command: "touch data.txt", hint: "touch data.txt" },
          { order: 4, instruction: "Usuń plik 'data.txt'", command: "rm data.txt", hint: "rm data.txt" }
        ],
        quiz: [
          {
            question: "Co robi komenda 'mkdir'?",
            options: ["Usuwa plik", "Tworzy plik", "Tworzy folder", "Zmienia nazwę"],
            correct: 2,
            explanation: "mkdir = Make Directory."
          }
        ]
      },
       {
        id: 'basics-3',
        title: 'Wyświetlanie treści',
        description: 'Komendy cat i echo',
        difficulty: 'beginner',
        commands: ['cat', 'echo'],
        content: `
# Podgląd i edycja

- **echo** - wypisuje tekst na ekran.
- **cat** (Concatenate) - wyświetla zawartość pliku.
        `,
        steps: [
          { order: 1, instruction: "Wypisz 'Witaj Swiecie'", command: "echo Witaj Swiecie", hint: "echo Witaj Swiecie" },
          { order: 2, instruction: "Wyświetl zawartość pliku notes.txt w katalogu domowym", command: "cat notes.txt", hint: "Upewnij się że jesteś w home (cd /home/user) i wpisz cat notes.txt" }
        ],
        quiz: [
          {
            question: "Jak szybko wypisać tekst w terminalu?",
            options: ["print", "echo", "say", "write"],
            correct: 1,
            explanation: "Echo po prostu powtarza to co mu podasz."
          }
        ]
      }
    ]
  },
  {
    id: 'advanced',
    title: 'Zarządzanie Systemem',
    icon: '🔧',
    description: 'Procesy i informacje',
    lessons: [
       {
        id: 'adv-1',
        title: 'Informacje o systemie',
        description: 'whoami, date',
        difficulty: 'intermediate',
        commands: ['whoami', 'date'],
        content: `
# Kim jestem i która godzina?

- **whoami** - pokazuje nazwę obecnego użytkownika.
- **date** - pokazuje obecną datę i czas systemowy.
        `,
        steps: [
          { order: 1, instruction: "Sprawdź jakiego użytkownika używasz", command: "whoami", hint: "whoami" },
          { order: 2, instruction: "Sprawdź datę", command: "date", hint: "date" }
        ],
        quiz: []
      }
    ]
  }
];

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-lesson',
    name: 'Pierwszy Krok',
    description: 'Ukończ pierwszą lekcję',
    icon: '🎓',
    condition: (p) => p.completedLessons.length >= 1
  },
  {
    id: 'command-10',
    name: 'Początkujący',
    description: 'Wykonaj 10 komend',
    icon: '⌨️',
    condition: (p) => p.commandsExecuted.length >= 10
  },
   {
    id: 'quiz-master',
    name: 'Mistrz Quizu',
    description: 'Zdobądź 100% w quizie',
    icon: '🏆',
    condition: (p) => Object.values(p.quizScores).some(s => s.score === s.total && s.total > 0)
  }
];