import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { MapPin, Navigation } from 'lucide-react';

interface GPSearchButtonProps {
  onLocationFound: (lat: number, lng: number) => void;
  onError?: (error: string) => void;
  disabled?: boolean;
  className?: string;
}

const GPSearchButton: React.FC<GPSearchButtonProps> = ({
  onLocationFound,
  onError,
  disabled = false,
  className = ''
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [hasLocation, setHasLocation] = useState(false);

  useEffect(() => {
    // Check if geolocation is supported
    if ('geolocation' in navigator) {
      setHasLocation(true);
    }
  }, []);

  const getCurrentLocation = () => {
    if (!hasLocation) {
      onError?.('La géolocalisation n\'est pas supportée par votre navigateur');
      return;
    }

    setIsLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        onLocationFound(latitude, longitude);
        setIsLoading(false);
      },
      (error) => {
        let errorMessage = 'Erreur de géolocalisation';
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Permission de géolocalisation refusée';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Position indisponible';
            break;
          case error.TIMEOUT:
            errorMessage = 'Délai d\'attente dépassé';
            break;
        }
        
        onError?.(errorMessage);
        setIsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    );
  };

  return (
    <Button
      onClick={getCurrentLocation}
      disabled={disabled || isLoading || !hasLocation}
      className={className}
    >
      {isLoading ? (
        <>
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
          Recherche...
        </>
      ) : hasLocation ? (
        <>
          <Navigation className="w-4 h-4 mr-2" />
          Near Me Now
        </>
      ) : (
        <>
          <MapPin className="w-4 h-4 mr-2" />
          GPS non disponible
        </>
      )}
    </Button>
  );
};

export default GPSearchButton;
