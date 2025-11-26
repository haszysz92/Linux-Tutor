
import React, { useState, useEffect } from 'react';
import { Lesson, AIExplanation } from '../types';
import { HelpCircle, Bot, Terminal, CheckCircle, BookOpen, Info, Hash, Flag, PlayCircle, ArrowLeft, ArrowRight } from 'lucide-react';

interface Props {
  lesson: Lesson; // Obiekt lekcji zawierający tytuł, opis, treść itp.
  onExplain: (cmd: string) => void; // Funkcja do wywołania wyjaśnienia AI
  onStartQuiz: () => void; // Funkcja do rozpoczęcia quizu
  aiLoading: boolean; // Flaga oznaczająca ładowanie odpowiedzi AI
  aiResponse: AIExplanation | null; // Odpowiedź z AI
  onNext?: () => void; // Funkcja do przejścia do następnej lekcji
  onPrevious?: () => void; // Funkcja do przejścia do poprzedniej lekcji
  hasNext?: boolean; // Czy istnieje następna lekcja
  hasPrevious?: boolean; // Czy istnieje poprzednia lekcja
}

// Komponent LessonView wyświetla treść lekcji lub asystenta AI
const LessonView: React.FC<Props> = ({ 
  lesson, 
  onExplain, 
  onStartQuiz, 
  aiLoading, 
  aiResponse,
  onNext,
  onPrevious,
  hasNext,
  hasPrevious
}) => {
  const [showAI, setShowAI] = useState(false); // Stan widoczności panelu AI

  // Automatyczne pokazanie panelu AI, gdy pojawi się odpowiedź lub trwa ładowanie
  useEffect(() => {
    if (aiResponse || aiLoading) setShowAI(true);
  }, [aiResponse, aiLoading]);

  // Reset widoku do instrukcji przy zmianie lekcji
  useEffect(() => {
    setShowAI(false);
  }, [lesson.id]);

  return (
    <div className="flex flex-col h-full bg-white text-slate-800 overflow-hidden font-sans border-l border-gray-200">
      {/* Sticky Header - Nagłówek przyklejony do góry */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 shrink-0 flex justify-between items-center z-10 shadow-sm">
         <div className="flex items-center gap-2 text-blue-600">
            <BookOpen size={20} />
            <span className="font-bold text-sm uppercase tracking-wider">Instrukcje</span>
         </div>
         <div className="flex gap-2">
             {/* Przycisk przełączania widoku na AI */}
             <button 
                onClick={() => setShowAI(!showAI)}
                className={`p-2 rounded-md transition-colors ${showAI ? 'bg-purple-100 text-purple-700' : 'text-gray-400 hover:bg-gray-100'}`}
                title="AI Asystent"
             >
                 <Bot size={20} />
             </button>
         </div>
      </div>

      {/* Scrollable Content - Przewijalna treść */}
      <div className="flex-1 overflow-y-auto scroll-smooth bg-white">
        {showAI ? (
             // Widok Asystenta AI
             <div className="p-6 min-h-full bg-purple-50/30">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-purple-900 flex items-center gap-2">
                        <Bot size={20} className="text-purple-600" />
                        Asystent AI
                    </h3>
                    <button onClick={() => setShowAI(false)} className="text-xs text-purple-600 hover:underline">
                        Wróć do lekcji
                    </button>
                </div>

                {aiLoading ? (
                   // Stan ładowania AI
                   <div className="flex flex-col items-center justify-center py-12 text-slate-400 space-y-4">
                     <div className="w-8 h-8 border-2 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
                     <p className="text-sm text-slate-600 font-medium animate-pulse">Analizuję...</p>
                   </div>
                ) : aiResponse ? (
                   // Wyświetlanie odpowiedzi AI
                   <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                      {/* Główna sekcja wyjaśnienia */}
                      <div className="bg-white border border-purple-200 rounded-xl shadow-sm p-5 relative overflow-hidden">
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-purple-500"></div>
                        <h4 className="text-sm font-bold text-slate-900 mb-2">Wyjaśnienie</h4>
                        <p className="text-slate-700 text-sm leading-relaxed">
                            {aiResponse.explanation}
                        </p>
                        {/* Składnia komendy */}
                        {aiResponse.syntax && (
                            <div className="mt-4 bg-slate-100 p-2 rounded border border-slate-200 flex items-center gap-2">
                                <Hash size={14} className="text-slate-400" />
                                <code className="font-mono text-xs text-slate-700 font-semibold">{aiResponse.syntax}</code>
                            </div>
                        )}
                      </div>

                      {/* Flagi i opcje */}
                      {aiResponse.flags && aiResponse.flags.length > 0 && (
                          <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5">
                              <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                                  <Flag size={16} className="text-blue-500" />
                                  Popularne flagi
                              </h4>
                              <div className="space-y-2">
                                  {aiResponse.flags.map((flag, i) => (
                                      <div key={i} className="flex gap-3 text-sm">
                                          <span className="font-mono text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100 min-w-[3rem] text-center h-fit">
                                              {flag.flag}
                                          </span>
                                          <span className="text-slate-600">{flag.description}</span>
                                      </div>
                                  ))}
                              </div>
                          </div>
                      )}

                      {/* Scenariusze użycia */}
                      {aiResponse.scenarios && aiResponse.scenarios.length > 0 && (
                          <div className="space-y-3">
                              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 px-1">
                                  <PlayCircle size={16} className="text-green-600" />
                                  Przykłady użycia
                              </h4>
                              {aiResponse.scenarios.map((scenario, i) => (
                                  <div key={i} className="bg-slate-900 rounded-lg overflow-hidden shadow-sm border border-slate-700">
                                      <div className="bg-slate-950 px-3 py-2 flex items-center border-b border-slate-800">
                                          <span className="text-xs font-medium text-slate-300">{scenario.description}</span>
                                      </div>
                                      <div className="p-3 overflow-x-auto">
                                          <pre className="font-mono text-xs text-green-400 whitespace-pre-wrap">
                                              {scenario.output}
                                          </pre>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      )}

                      {/* Wskazówki */}
                      <div className="space-y-4">
                          {aiResponse.tips && aiResponse.tips.length > 0 && (
                              <div className="bg-amber-50 border border-amber-200/60 rounded-lg p-4">
                                <h4 className="text-xs font-bold text-amber-800 uppercase mb-2 flex items-center gap-1.5">
                                    💡 Wskazówki
                                </h4>
                                <ul className="space-y-2">
                                    {aiResponse.tips.map((tip, i) => (
                                        <li key={i} className="text-slate-700 text-xs leading-snug list-disc list-inside">
                                            {tip}
                                        </li>
                                    ))}
                                </ul>
                              </div>
                          )}
                      </div>

                      {/* Powiązane komendy */}
                      {aiResponse.relatedCommands && (
                          <div className="pt-4 border-t border-gray-200">
                              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Powiązane</p>
                              <div className="flex flex-wrap gap-2">
                                  {aiResponse.relatedCommands.map(cmd => (
                                      <button 
                                        key={cmd} 
                                        onClick={() => onExplain(cmd)}
                                        className="px-2.5 py-1 bg-white border border-gray-300 rounded-md text-xs text-slate-600 font-mono hover:border-blue-400 hover:text-blue-600 transition-colors shadow-sm"
                                      >
                                          {cmd}
                                      </button>
                                  ))}
                              </div>
                          </div>
                      )}
                   </div>
                ) : (
                    // Pusty stan AI
                    <div className="text-center py-10 text-slate-500 text-sm">
                        <Bot className="w-10 h-10 mx-auto mb-3 opacity-20" />
                        <p>Wybierz "Wyjaśnij" przy zadaniu, aby uzyskać pomoc.</p>
                    </div>
                )}
             </div>
        ) : (
          // Widok Lekcji
          <div className="p-8 max-w-3xl mx-auto">
            {/* Blok Tytułowy */}
            <div className="mb-8">
                 <h1 className="text-3xl font-extrabold text-slate-900 mb-3 tracking-tight">{lesson.title}</h1>
                 <p className="text-base text-slate-600 leading-relaxed">{lesson.description}</p>
            </div>

            {/* Treść Markdown-like */}
            <div className="prose prose-slate max-w-none mb-10 text-slate-700 leading-7">
                {lesson.content.split('\n').map((line, i) => {
                    if (line.startsWith('# ')) return null; // Pomiń h1, ponieważ użyliśmy title
                    if (line.startsWith('## ')) return <h3 key={i} className="text-lg font-bold text-slate-900 mt-6 mb-3">{line.replace('## ', '')}</h3>;
                    if (line.startsWith('- ')) {
                        // Podświetlanie pogrubionych terminów
                        const text = line.replace('- ', '');
                        const parts = text.split(/(\*\*.*?\*\*)/g);
                        return (
                            <li key={i} className="ml-4 list-disc mb-2">
                                {parts.map((part, idx) => {
                                    if (part.startsWith('**') && part.endsWith('**')) {
                                        return <strong key={idx} className="font-bold text-slate-900 bg-yellow-100/50 px-1 rounded">{part.slice(2, -2)}</strong>;
                                    }
                                    return part;
                                })}
                            </li>
                        );
                    }
                    if (line.startsWith('1. ')) return <div key={i} className="ml-4 mb-2 font-semibold text-slate-800">{line}</div>;
                    return <p key={i} className="mb-4">{line}</p>;
                })}
            </div>

            {/* Zadania */}
            <div className="space-y-6 mb-10">
              <div className="flex items-center gap-2 mb-4 border-b border-gray-200 pb-2">
                 <Terminal className="text-blue-600 w-5 h-5" />
                 <h3 className="text-base font-bold text-slate-900 uppercase tracking-wide">Zadania do wykonania</h3>
              </div>
              
              {lesson.steps.map((step) => (
                <div key={step.order} className="bg-white border border-gray-200 shadow-sm rounded-lg p-5 transition-all hover:shadow-md">
                  <div className="flex gap-4">
                    {/* Numer kroku */}
                    <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-full text-sm font-bold flex items-center justify-center shrink-0 border border-blue-100 mt-0.5">
                      {step.order}
                    </div>
                    <div className="flex-1 min-w-0">
                      {/* Instrukcja */}
                      <p className="font-semibold text-slate-900 mb-3 text-base">{step.instruction}</p>
                      
                      {/* Blok komendy */}
                      <div className="relative group">
                         <div className="bg-[#1e293b] border border-slate-700 rounded-md p-3 mb-3 flex items-center justify-between shadow-inner">
                            <code className="font-mono text-sm text-green-400 flex-1 truncate">
                                $ {step.command}
                            </code>
                            {/* Przycisk Wyjaśnij (pojawia się po najechaniu) */}
                            <button 
                                onClick={() => {
                                    onExplain(step.command);
                                    setShowAI(true);
                                }}
                                className="opacity-0 group-hover:opacity-100 transition-opacity px-3 py-1 bg-slate-700 hover:bg-slate-600 text-white border border-slate-600 rounded text-xs flex items-center gap-1.5 shadow-lg"
                                title="Wyjaśnij"
                            >
                                <Info size={12}/> Wyjaśnij
                            </button>
                         </div>
                      </div>
                      
                      {/* Oczekiwany wynik */}
                      {step.expectedOutput && (
                        <div className="mb-3">
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Oczekiwany wynik</p>
                             <div className="bg-[#0f172a] border border-slate-800 rounded p-2.5">
                                <pre className="font-mono text-xs text-slate-400 whitespace-pre-wrap leading-relaxed">
                                    {step.expectedOutput}
                                </pre>
                             </div>
                        </div>
                      )}

                      {/* Podpowiedź */}
                      {step.hint && (
                        <div className="flex gap-2 text-sm text-slate-500 items-start bg-slate-50 p-3 rounded border border-slate-100">
                          <HelpCircle size={16} className="mt-0.5 text-slate-400 shrink-0" />
                          <span className="leading-relaxed">{step.hint}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Przycisk Quizu */}
            <div className="pt-6 pb-8">
               <button 
                 onClick={onStartQuiz}
                 className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 transition-all transform hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-3 text-base"
               >
                 <CheckCircle size={20} />
                 Sprawdź wiedzę (Quiz)
               </button>
            </div>

            {/* Przyciski Nawigacji (Poprzednia / Następna lekcja) */}
            <div className="flex items-center justify-between border-t border-slate-100 pt-8">
                <button
                    onClick={onPrevious}
                    disabled={!hasPrevious}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors
                        ${hasPrevious 
                            ? 'text-slate-600 hover:bg-slate-50 hover:text-slate-900' 
                            : 'text-slate-300 cursor-not-allowed'}`}
                >
                    <ArrowLeft size={16} />
                    Poprzednia
                </button>

                <button
                    onClick={onNext}
                    disabled={!hasNext}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors
                        ${hasNext 
                            ? 'text-blue-600 hover:bg-blue-50 hover:text-blue-700' 
                            : 'text-slate-300 cursor-not-allowed'}`}
                >
                    Następna
                    <ArrowRight size={16} />
                </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LessonView;
