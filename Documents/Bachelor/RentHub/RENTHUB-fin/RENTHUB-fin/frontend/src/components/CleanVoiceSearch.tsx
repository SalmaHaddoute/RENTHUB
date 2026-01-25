import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, MicOff } from 'lucide-react';

interface CleanVoiceSearchProps {
  onResult: (transcript: string) => void;
  onError?: (error: string) => void;
  disabled?: boolean;
  className?: string;
}

const CleanVoiceSearch: React.FC<CleanVoiceSearchProps> = ({
  onResult,
  onError,
  disabled = false,
  className = ''
}) => {
  const [isListening, setIsListening] = useState(false);

  const startListening = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      onError?.('La reconnaissance vocale n\'est pas supportée par votre navigateur');
      return;
    }

    const recognition = new SpeechRecognition();
    
    recognition.lang = 'fr-FR';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      try {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          onResult(transcript);
        }
      } catch (error) {
        console.error('Error processing speech result:', error);
      }
      setIsListening(false);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      const errorMessage = event.error || 'erreur inconnue';
      onError?.(`Erreur: ${errorMessage}`);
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

  const stopListening = () => {
    setIsListening(false);
  };

  return (
    <Button
      onClick={isListening ? stopListening : startListening}
      disabled={disabled}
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

export default CleanVoiceSearch;
