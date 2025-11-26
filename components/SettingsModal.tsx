import React from 'react';
import { X, Key } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsModal: React.FC<Props> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-[#2d2d2d] border border-gray-600 rounded-lg max-w-md w-full p-6 shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Key className="w-5 h-5 text-green-400" />
            Konfiguracja API
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="bg-blue-900/30 border border-blue-800 p-3 rounded text-sm text-blue-200">
            <p className="mb-2">Aplikacja korzysta z klucza API zdefiniowanego w zmiennych środowiskowych.</p>
            <p className="text-xs text-blue-300">
              Konfiguracja ręczna została wyłączona. Upewnij się, że zmienna <code>API_KEY</code> jest ustawiona.
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6">
            <button 
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded font-medium"
            >
              Zamknij
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;