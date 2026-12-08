import React from 'react';
import { useVisualizationStore } from '../../store/visualizationStore';
import { Gauge } from 'lucide-react';

const SPEEDS = [0.25, 0.5, 1, 2, 4, 8];

export const SpeedSelector: React.FC = () => {
  const { playbackSpeed, setSpeed } = useVisualizationStore();

  return (
    <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
      <div className="flex items-center gap-1 px-2 text-xs text-slate-400 font-mono">
        <Gauge className="w-3.5 h-3.5 text-indigo-400" />
        <span className="hidden sm:inline">Speed:</span>
      </div>

      <div className="flex items-center gap-1">
        {SPEEDS.map((speed) => (
          <button
            key={speed}
            onClick={() => setSpeed(speed)}
            className={`px-2 py-1 rounded-lg text-xs font-mono font-medium transition-colors ${
              playbackSpeed === speed
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            {speed}x
          </button>
        ))}
      </div>
    </div>
  );
};
