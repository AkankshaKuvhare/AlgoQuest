import React, { useEffect } from 'react';
import { useVisualizationStore } from '../../store/visualizationStore';
import { TimelineControls } from './TimelineControls';

export const PlaybackController: React.FC = () => {
  const { isPlaying, play, pause, nextStep, previousStep, reset, steps } =
    useVisualizationStore();

  // Keyboard shortcut listener for interactive replay
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input or textarea
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        return;
      }

      if (steps.length === 0) return;

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          if (isPlaying) {
            pause();
          } else {
            play();
          }
          break;
        case 'ArrowRight':
          e.preventDefault();
          nextStep();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          previousStep();
          break;
        case 'KeyR':
          e.preventDefault();
          reset();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPlaying, play, pause, nextStep, previousStep, reset, steps.length]);

  return <TimelineControls />;
};
