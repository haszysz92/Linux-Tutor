
import React, { useState, useEffect, useCallback } from 'react';
import { Menu, PanelLeftOpen } from 'lucide-react';
import { COURSES, ACHIEVEMENTS } from './constants';
import { FileSystemService } from './services/fileSystem';
import { geminiService } from './services/geminiService';
import { progressService } from './services/progressService';
import { UserProgress, Lesson, AIExplanation, Course } from './types';

// Components
import Sidebar from './components/Sidebar';
import TerminalComponent from './components/TerminalComponent';
import LessonView from './components/LessonView';
import QuizModal from './components/QuizModal';

function App() {
  const [fileSystem] = useState(() => new FileSystemService());
  const [courses, setCourses] = useState<Course[]>(COURSES);
  
  // State
  const [currentLesson, setCurrentLesson] = useState<Lesson>(COURSES[0].lessons[0]);
  const [progress, setProgress] = useState<UserProgress>(progressService.load());
  
  // Sidebar State
  const [isMobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isDesktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  
  // AI State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<AIExplanation | null>(null);

  // Quiz State
  const [isQuizOpen, setQuizOpen] = useState(false);

  // Load progress on mount
  useEffect(() => {
    const saved = progressService.load();
    setProgress(saved);
  }, []);

  // Persist progress changes
  useEffect(() => {
    progressService.save(progress);
  }, [progress]);

  // Command Handler (from Terminal)
  const handleCommand = useCallback(async (cmd: string) => {
    const parts = cmd.trim().split(' ');
    const commandName = parts[0];

    // 1. Update Progress
    setProgress(prev => {
        const newCommands = prev.commandsExecuted.includes(commandName) 
            ? prev.commandsExecuted 
            : [...prev.commandsExecuted, commandName];
        
        // Check achievements
        const newAchievements = [...prev.achievements];
        ACHIEVEMENTS.forEach(ach => {
            if (!newAchievements.includes(ach.id) && ach.condition({ ...prev, commandsExecuted: newCommands })) {
                newAchievements.push(ach.id);
            }
        });

        return {
            ...prev,
            commandsExecuted: newCommands,
            achievements: newAchievements,
            lastActivity: Date.now()
        };
    });
  }, []);

  const handleExplain = async (cmd: string) => {
    setAiLoading(true);
    setAiResponse(null);
    
    try {
        const explanation = await geminiService.explainCommand(
            cmd, 
            `Lekcja: ${currentLesson.title}, Path: ${fileSystem.getCurrentPath()}`
        );
        setAiResponse(explanation);
    } catch (e) {
        setAiResponse({
            explanation: "Wystąpił błąd podczas komunikacji z AI.",
            output: "Error: API connection failed"
        });
    } finally {
        setAiLoading(false);
    }
  };

  const handleQuizComplete = (score: number) => {
      setProgress(prev => {
          const newScores = { ...prev.quizScores };
          const previousBest = newScores[currentLesson.id]?.score || 0;
          
          if (score > previousBest) {
             newScores[currentLesson.id] = {
                 score,
                 total: currentLesson.quiz.length,
                 date: Date.now()
             };
          }

          const passed = (score / currentLesson.quiz.length) >= 0.7;
          let newCompleted = prev.completedLessons;
          if (passed && !newCompleted.includes(currentLesson.id)) {
              newCompleted = [...newCompleted, currentLesson.id];
          }

          return {
              ...prev,
              quizScores: newScores,
              completedLessons: newCompleted
          };
      });
      setQuizOpen(false);
  };

  const handleImportCourse = async (url: string) => {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();
      
      // Simple validation
      if (!data.id || !data.title || !Array.isArray(data.lessons)) {
        alert("Nieprawidłowy format kursu JSON.");
        return;
      }

      // Check if exists
      if (courses.find(c => c.id === data.id)) {
        alert("Ten kurs jest już dodany.");
        return;
      }

      setCourses(prev => [...prev, data as Course]);
      alert(`Pomyślnie zaimportowano kurs: ${data.title}`);
    } catch (error) {
      console.error(error);
      alert("Błąd importu. Upewnij się, że link jest poprawny (Raw JSON).");
    }
  };

  const resetProgress = () => {
      if(window.confirm("Czy na pewno chcesz zresetować postępy?")) {
          localStorage.removeItem('linuxTutorProgress');
          window.location.reload();
      }
  };

  return (
    <div className="flex h-screen bg-[#1e1e1e] overflow-hidden font-sans">
      {/* Sidebar */}
      <Sidebar
        courses={courses}
        currentLessonId={currentLesson.id}
        onSelectLesson={setCurrentLesson}
        progress={progress}
        isOpen={isDesktopSidebarOpen}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onToggleCollapse={() => setDesktopSidebarOpen(!isDesktopSidebarOpen)}
        onReset={resetProgress}
        onImportCourse={handleImportCourse}
      />

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${isDesktopSidebarOpen ? 'md:ml-72' : 'md:ml-0'} relative h-full`}>
        
        {/* Mobile Header */}
        <div className="md:hidden h-14 bg-white border-b border-gray-200 flex items-center px-4 justify-between shrink-0 shadow-sm z-20">
            <div className="flex items-center gap-3">
                <button onClick={() => setMobileSidebarOpen(true)} className="text-slate-600 hover:text-slate-900">
                    <Menu size={24} />
                </button>
                <span className="font-bold text-slate-800">Linux Tutor</span>
            </div>
        </div>

        {/* Desktop Toggle Button (Floating) */}
        <button 
            onClick={() => setDesktopSidebarOpen(!isDesktopSidebarOpen)}
            className={`hidden md:flex absolute top-4 z-50 bg-slate-800 text-slate-400 hover:text-white p-1.5 rounded-md border border-slate-700 shadow-lg transition-all duration-300 ${isDesktopSidebarOpen ? '-left-10 opacity-0 pointer-events-none' : 'left-4'}`}
            title="Pokaż menu"
        >
            <PanelLeftOpen size={20} />
        </button>

        <div className="flex flex-1 h-full overflow-hidden flex-col md:flex-row">
            
            {/* Left Split: Terminal (Dark Theme) */}
            <div className="flex-1 h-1/2 md:h-full bg-[#0d1117] relative flex flex-col min-w-0">
                <div className="h-10 bg-[#161b22] flex items-center px-4 justify-between text-xs text-gray-400 select-none border-b border-[#30363d] shrink-0">
                    <div className="flex items-center gap-2">
                        {!isDesktopSidebarOpen && <div className="w-8" />} {/* Spacer for toggle button */}
                        <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                        <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                        <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
                        <span className="ml-2 font-mono opacity-60">user@linux: ~</span>
                    </div>
                    <span className="uppercase tracking-wider font-bold opacity-50">Terminal</span>
                </div>
                <div className="flex-1 min-h-0 p-1 relative">
                    <TerminalComponent 
                        fs={fileSystem} 
                        onCommand={handleCommand}
                    />
                </div>
            </div>

            {/* Right Split: Lesson View (Light Theme) */}
            <div className="flex-1 h-1/2 md:h-full border-t-4 md:border-t-0 md:border-l-4 border-slate-200 bg-white min-w-0 max-w-full md:max-w-[45%] lg:max-w-[40%] relative shadow-xl z-10">
                 <LessonView 
                    lesson={currentLesson} 
                    onExplain={handleExplain}
                    onStartQuiz={() => setQuizOpen(true)}
                    aiLoading={aiLoading}
                    aiResponse={aiResponse}
                 />
            </div>
        </div>
      </div>
      
      <QuizModal 
        isOpen={isQuizOpen}
        questions={currentLesson.quiz}
        onClose={() => setQuizOpen(false)}
        onComplete={handleQuizComplete}
      />

      {/* Overlay for mobile sidebar */}
      {isMobileSidebarOpen && (
        <div 
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-30 md:hidden"
            onClick={() => setMobileSidebarOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
