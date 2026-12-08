import React from 'react';
import { ExplanationLevel } from '../../types';
import { GraduationCap, BookOpen, Compass } from 'lucide-react';

interface ExplanationLevelSelectorProps {
  currentLevel: ExplanationLevel;
  onSelectLevel: (level: ExplanationLevel) => void;
}

const LEVELS: {
  id: ExplanationLevel;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  activeColor: string;
}[] = [
  {
    id: 'beginner',
    label: 'Beginner',
    subtitle: 'Intuitive & Plain English',
    icon: GraduationCap,
    activeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 ring-1 ring-emerald-500/30',
  },
  {
    id: 'intermediate',
    label: 'Intermediate',
    subtitle: 'Pointers & DAA Reasoning',
    icon: BookOpen,
    activeColor: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40 ring-1 ring-indigo-500/30',
  },
  {
    id: 'expert',
    label: 'Expert',
    subtitle: 'Asymptotics & Invariants',
    icon: Compass,
    activeColor: 'bg-purple-500/20 text-purple-400 border-purple-500/40 ring-1 ring-purple-500/30',
  },
];

export const ExplanationLevelSelector: React.FC<ExplanationLevelSelectorProps> = ({
  currentLevel,
  onSelectLevel,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-1 hidden sm:inline">
        Coach Depth:
      </span>
      <div className="inline-flex rounded-xl bg-slate-900/90 p-1 border border-slate-800 shadow-inner">
        {LEVELS.map((lvl) => {
          const Icon = lvl.icon;
          const isActive = currentLevel === lvl.id;
          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => onSelectLevel(lvl.id)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 ${
                isActive
                  ? `${lvl.activeColor} shadow-sm font-semibold`
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
              title={lvl.subtitle}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{lvl.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
