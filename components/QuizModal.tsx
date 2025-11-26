import React, { useState } from 'react';
import { QuizQuestion } from '../types';
import { CheckCircle, XCircle, Award } from 'lucide-react';

interface Props {
  isOpen: boolean;
  questions: QuizQuestion[];
  onClose: () => void;
  onComplete: (score: number) => void;
}

const QuizModal: React.FC<Props> = ({ isOpen, questions, onClose, onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [lastCorrect, setLastCorrect] = useState(false);
  const [completed, setCompleted] = useState(false);

  if (!isOpen || !questions || questions.length === 0) return null;

  const currentQ = questions[currentIndex];

  const handleAnswer = (index: number) => {
    const isCorrect = index === currentQ.correct;
    if (isCorrect) setScore(s => s + 1);
    setLastCorrect(isCorrect);
    setShowExplanation(true);
  };

  const nextQuestion = () => {
    setShowExplanation(false);
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(c => c + 1);
    } else {
      setCompleted(true);
      onComplete(lastCorrect ? score + 1 : score); // Add last point if correct
    }
  };

  if (completed) {
    const percentage = Math.round((score / questions.length) * 100);
    const passed = percentage >= 70;
    
    return (
      <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
        <div className="bg-[#2d2d2d] border border-gray-600 rounded-lg max-w-md w-full p-8 text-center animate-in fade-in zoom-in duration-300">
           <Award className={`w-16 h-16 mx-auto mb-4 ${passed ? 'text-green-500' : 'text-yellow-500'}`} />
           <h2 className="text-2xl font-bold text-white mb-2">{passed ? 'Gratulacje!' : 'Spróbuj ponownie'}</h2>
           <p className="text-gray-300 mb-6">Wynik: {score} / {questions.length} ({percentage}%)</p>
           
           <div className="flex justify-center gap-4">
             <button 
                onClick={onClose}
                className="px-6 py-2 bg-gray-600 hover:bg-gray-500 rounded text-white"
             >
                Zamknij
             </button>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-[#2d2d2d] border border-gray-600 rounded-lg max-w-lg w-full p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-4">
           <span className="text-gray-400 text-sm">Pytanie {currentIndex + 1} / {questions.length}</span>
           <span className="text-green-400 font-mono text-sm">Score: {score}</span>
        </div>

        <h3 className="text-xl text-white font-medium mb-6">{currentQ.question}</h3>

        <div className="space-y-3 mb-6">
          {currentQ.options.map((opt, idx) => (
            <button
              key={idx}
              disabled={showExplanation}
              onClick={() => handleAnswer(idx)}
              className={`w-full text-left p-3 rounded border transition-colors ${
                showExplanation
                  ? idx === currentQ.correct 
                    ? 'bg-green-900/50 border-green-500 text-green-100'
                    : 'bg-gray-800 border-gray-700 text-gray-500'
                  : 'bg-gray-800 border-gray-700 text-gray-200 hover:bg-gray-700 hover:border-gray-500'
              }`}
            >
              <span className="inline-block w-6 font-mono text-gray-500">{String.fromCharCode(65+idx)}.</span>
              {opt}
            </button>
          ))}
        </div>

        {showExplanation && (
          <div className={`p-4 rounded mb-4 ${lastCorrect ? 'bg-green-900/30 border-green-800' : 'bg-red-900/30 border-red-800'} border`}>
             <div className="flex items-center gap-2 mb-2 font-bold">
               {lastCorrect ? <CheckCircle className="text-green-500 w-5 h-5"/> : <XCircle className="text-red-500 w-5 h-5"/>}
               <span className={lastCorrect ? 'text-green-400' : 'text-red-400'}>
                 {lastCorrect ? 'Poprawnie!' : 'Błąd'}
               </span>
             </div>
             <p className="text-sm text-gray-300">{currentQ.explanation}</p>
          </div>
        )}

        {showExplanation && (
          <div className="flex justify-end">
            <button 
              onClick={nextQuestion}
              className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded font-medium"
            >
              {currentIndex === questions.length - 1 ? 'Zakończ' : 'Następne'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizModal;