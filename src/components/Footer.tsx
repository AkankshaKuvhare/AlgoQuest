import React from 'react';
import { Swords, Code2 } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-800 bg-slate-900/60 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2 text-slate-400 text-sm">
            <Swords className="w-4 h-4 text-indigo-400" />
            <span className="font-semibold text-slate-200">Pattern Quest</span>
            <span>— The Algorithm Arena</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <Code2 className="w-3.5 h-3.5 text-indigo-400" />
              Naive Search
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Code2 className="w-3.5 h-3.5 text-indigo-400" />
              KMP Algorithm
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Code2 className="w-3.5 h-3.5 text-indigo-400" />
              Rabin-Karp
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Code2 className="w-3.5 h-3.5 text-indigo-400" />
              Boyer-Moore
            </span>
          </div>

          <div className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} Pattern Quest. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};
