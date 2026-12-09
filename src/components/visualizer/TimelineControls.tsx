import React from 'react';
import { useVisualizationStore } from '../../store/visualizationStore';
import { Play, Pause, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { SpeedSelector } from './SpeedSelector';

export const TimelineControls: React.FC = () => {
  const {
    steps,
    currentStepIndex,
    isPlaying,
    play,
    pause,
    reset,
    nextStep,
    previousStep,
    jumpToStep,
  } = useVisualizationStore();

  const totalSteps = steps.length;
  const isAtStart = currentStepIndex === 0;
  const isAtEnd = totalSteps === 0 || currentStepIndex >= totalSteps - 1;
  const sliderMax = Math.max(0, totalSteps - 1);
  const progressPercent = sliderMax > 0 ? Math.round((currentStepIndex / sliderMax) * 100) : 0;

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    jumpToStep(Number(e.target.value));
  };

  return (
    <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-md space-y-4">
      {/* Slider & Step Indicator */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-slate-400">Execution Timeline</span>
          <span className="text-indigo-400 font-bold">
            {totalSteps > 0 ? currentStepIndex + 1 : 0}{' '}
            <span className="text-slate-600 font-normal">/</span> {totalSteps} steps
          </span>
        </div>

        <div className="relative flex items-center">
          <input
            type="range"
            min={0}
            max={sliderMax}
            value={totalSteps > 0 ? currentStepIndex : 0}
            disabled={totalSteps === 0}
            onChange={handleSliderChange}
            aria-label="Algorithm timeline step scrubber"
            style={{
              background: `linear-gradient(to right, #6366f1 ${progressPercent}%, #020617 ${progressPercent}%)`,
            }}
            className="ui-slider"
          />
        </div>
      </div>

      {/* Control Buttons & Speed */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        {/* Playback Buttons */}
        <div className="flex items-center gap-2">
          {/* Reset */}
          <button
            onClick={reset}
            disabled={totalSteps === 0 || isAtStart}
            title="Reset to step 0"
            className="ui-btn-icon p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Previous Step */}
          <button
            onClick={previousStep}
            disabled={totalSteps === 0 || isAtStart}
            title="Previous step"
            className="ui-btn-icon p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          {/* Play / Pause Primary Button */}
          {isPlaying ? (
            <button
              onClick={pause}
              disabled={totalSteps === 0}
              title="Pause playback"
              className="ui-btn-primary flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-medium text-sm shadow-lg shadow-amber-600/30"
            >
              <Pause className="w-4 h-4" />
              <span>Pause</span>
            </button>
          ) : (
            <button
              onClick={play}
              disabled={totalSteps === 0}
              title="Play automatic animation"
              className="ui-btn-primary flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm shadow-lg shadow-indigo-600/30"
            >
              <Play className="w-4 h-4" />
              <span>{isAtEnd ? 'Replay' : 'Play'}</span>
            </button>
          )}

          {/* Next Step */}
          <button
            onClick={nextStep}
            disabled={totalSteps === 0 || isAtEnd}
            title="Next step"
            className="ui-btn-icon p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        {/* Speed Selector */}
        <SpeedSelector />
      </div>
    </div>
  );
};
