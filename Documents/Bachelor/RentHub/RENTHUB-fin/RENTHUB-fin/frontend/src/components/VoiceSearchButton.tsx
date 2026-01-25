import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, MicOff } from 'lucide-react';

interface VoiceSearchButtonProps {
  onResult: (transcript: string) => void;
  onError?: (error: string) => void;
  disabled?: boolean;
  className?: string;
}

// Type definitions for Web Speech API
interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList;
  error?: string;
}

interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionError {
  error: string;
  message?: string;
}

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    SpeechRecognition: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    webkitSpeechRecognition: any;
  }
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: () => void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: SpeechRecognitionError) => void;
  onend: () => void;
  start(): void;
  stop(): void;
}

const VoiceSearchButton: React.FC<VoiceSearchButtonProps> = ({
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
      const transcript = event.results[0][0].transcript;
      if (transcript) {
        onResult(transcript);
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

export default VoiceSearchButton;
