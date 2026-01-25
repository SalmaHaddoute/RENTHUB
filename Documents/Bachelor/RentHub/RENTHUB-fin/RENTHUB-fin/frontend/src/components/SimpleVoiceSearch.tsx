import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, MicOff } from 'lucide-react';

interface SimpleVoiceSearchProps {
  onResult: (transcript: string) => void;
  onError?: (error: string) => void;
  disabled?: boolean;
  className?: string;
}

const SimpleVoiceSearch: React.FC<SimpleVoiceSearchProps> = ({
  onResult,
  onError,
  disabled = false,
  className = ''
}) => {
  const [isListening, setIsListening] = useState(false);

  const startListening = () => {
    // Check if browser supports speech recognition
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      onError?.('La reconnaissance vocale n\'est pas supportée par votre navigateur');
      return;
    }

    // Get the speech recognition API
    const SpeechRecognitionAPI = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    const recognition = new SpeechRecognitionAPI();
    
    recognition.lang = 'fr-FR';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      onResult(transcript);
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      onError?.(`Erreur: ${event.error || 'erreur inconnue'}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    try {
      recognition.start();
    } catch (error) {
      onError?.('Impossible de démarrer la reconnaissance vocale');
      setIsListening(false);
    }
  };

  return (
    <Button
      onClick={startListening}
      disabled={disabled || isListening}
      className={`${className} ${isListening ? 'bg-red-500 hover:bg-red-600' : ''}`}
    >
      {isListening ? (
        <>
          <MicOff className="w-4 h-4 mr-2" />
          Arrêter
        </>
      ) : (
        <>
          <Mic className="w-4 h-4 mr-2" />
          Recherche vocale
        </>
      )}
    </Button>
  );
};

export default SimpleVoiceSearch;
