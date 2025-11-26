
import React from 'react';
import { Course, Lesson, UserProgress } from '../types';
import { CheckCircle, Circle, Trophy, Command, PanelLeftClose, Github, Download } from 'lucide-react';

interface Props {
  courses: Course[];
  currentLessonId: string | null;
  onSelectLesson: (lesson: Lesson) => void;
  progress: UserProgress;
  isOpen: boolean;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onToggleCollapse: () => void;
  onReset: () => void;
  onImportCourse: (url: string) => void;
}

const Sidebar: React.FC<Props> = ({ 
  courses, 
  currentLessonId, 
  onSelectLesson, 
  progress,
  isOpen,
  isMobileOpen,
  onCloseMobile,
  onToggleCollapse,
  onReset,
  onImportCourse
}) => {
  
  const isLessonCompleted = (id: string) => progress.completedLessons.includes(id);

  const calculateCourseProgress = (course: Course) => {
      const total = course.lessons.length;
      const completed = course.lessons.filter(l => isLessonCompleted(l.id)).length;
      return Math.round((completed / total) * 100);
  };

  const handleImportClick = () => {
      const url = prompt("Podaj URL do pliku RAW JSON z kursem (np. z GitHub Gist):");
      if (url) {
          onImportCourse(url);
      }
  };

  return (
    <div className={`
      fixed inset-y-0 left-0 z-40 w-72 bg-[#0f172a] text-slate-300 border-r border-slate-800 transform transition-transform duration-300 ease-in-out flex flex-col font-sans shadow-2xl
      ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
      ${isOpen ? 'md:translate-x-0' : 'md:-translate-x-full'}
    `}>
      {/* Header */}
      <div className="h-14 flex items-center justify-between px-4 border-b border-slate-800 bg-[#020617] shrink-0">
        <div className="flex items-center">
            <Command className="text-blue-500 mr-3 w-6 h-6" />
            <h1 className="text-white font-bold text-lg tracking-wide">Linux Tutor</h1>
        </div>
        <button onClick={onToggleCollapse} className="hidden md:block text-slate-500 hover:text-slate-300">
            <PanelLeftClose size={20} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto py-6 px-4 space-y-8 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
        
        {courses.map(course => (
          <div key={course.id}>
            <div className="flex items-center justify-between text-slate-400 px-3 mb-3">
               <div className="flex items-center gap-2">
                 <span className="text-lg">{course.icon}</span>
                 <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{course.title}</span>
               </div>
               <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">{calculateCourseProgress(course)}%</span>
            </div>
            
            <div className="space-y-1">
              {course.lessons.map((lesson) => (
                <button
                  key={lesson.id}
                  onClick={() => {
                      onSelectLesson(lesson);
                      onCloseMobile();
                  }}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group
                    ${currentLessonId === lesson.id 
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                      : 'hover:bg-slate-800 hover:text-white text-slate-400'}
                  `}
                >
                  {isLessonCompleted(lesson.id) 
                    ? <CheckCircle size={16} className={`${currentLessonId === lesson.id ? 'text-blue-200' : 'text-green-500'} shrink-0`} /> 
                    : <Circle size={16} className={`shrink-0 opacity-50 group-hover:opacity-100 ${currentLessonId === lesson.id ? 'text-white' : 'text-slate-600'}`} />}
                  <span className="truncate text-left font-medium">{lesson.title}</span>
                </button>
              ))}
            </div>
          </div>
        ))}

        {/* Achievements */}
        <div className="pt-6 border-t border-slate-800">
          <div className="flex items-center gap-2 px-3 mb-4">
            <Trophy className="w-4 h-4 text-amber-500"/>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Twoje Osiągnięcia</h3>
          </div>
          <div className="grid grid-cols-5 gap-2 px-2">
            {progress.achievements.length > 0 ? (
                 progress.achievements.map((id) => (
                    <div key={id} className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center text-xl border border-slate-700 shadow-sm" title={id}>
                        🏆
                    </div>
                 ))
            ) : (
                <div className="col-span-5 text-xs text-slate-600 italic px-1">Rozpocznij naukę aby odblokować...</div>
            )}
          </div>
        </div>

      </div>

      {/* Footer */}
      <div className="p-4 border-t border-slate-800 bg-[#020617] shrink-0 space-y-3">
         <button 
            onClick={handleImportClick}
            className="w-full py-2 px-4 rounded border border-slate-700 text-xs text-slate-400 hover:text-white hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
         >
            <Github size={14} />
            Importuj kurs z GitHub
         </button>
         
         <button 
            onClick={onReset}
            className="w-full py-2 px-4 rounded border border-slate-700 text-xs text-slate-400 hover:text-red-400 hover:bg-red-900/20 hover:border-red-900 transition-colors text-center"
         >
            Resetuj postęp
         </button>
      </div>
    </div>
  );
};

export default Sidebar;
