import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { User, Award, Trophy, Zap, Calendar, Mail, ArrowRight, Shield } from 'lucide-react';
import { useAuth } from '../store/authStore';
import { AnimatedNumber } from '../components/common/AnimatedNumber';

export const Profile: React.FC = () => {
  const { currentUser, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" replace />;
  }

  const formattedDate = currentUser.created_at
    ? new Date(currentUser.created_at).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : 'Recently';

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4 animate-page-enter">
      {/* Header Profile Card */}
      <div className="p-8 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-8 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center space-x-5">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-600/30 text-white font-bold text-3xl">
              {currentUser.username.charAt(0).toUpperCase()}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-extrabold text-white tracking-tight">
                  {currentUser.username}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1">
                  <Shield className="w-3 h-3" />
                  Arena Challenger
                </span>
              </div>
              <p className="text-sm text-slate-400 flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-500" />
                <span>{currentUser.email}</span>
                <span className="text-slate-600">•</span>
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>Joined {formattedDate}</span>
              </p>
            </div>
          </div>

          <Link
            to="/dashboard"
            className="ui-btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium shadow-md shadow-indigo-600/20"
          >
            <span>Enter Arena</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Core Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {/* Username Card */}
        <div className="ui-card-hover p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Challenger Username</span>
            <User className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-white truncate">{currentUser.username}</div>
          <p className="text-xs text-slate-500">Unique Player Identifier</p>
        </div>

        {/* Level Card */}
        <div className="ui-card-hover p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Challenger Level</span>
            <Award className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-cyan-400">Level {currentUser.level}</div>
          <p className="text-xs text-slate-500">Rank Progression Stage</p>
        </div>

        {/* Total Score Card */}
        <div className="ui-card-hover p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Total Score</span>
            <Trophy className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-amber-400">
            <AnimatedNumber value={currentUser.total_score} /> <span className="text-lg font-medium text-slate-400">pts</span>
          </div>
          <p className="text-xs text-slate-500">Cumulative Arena Score</p>
        </div>
      </div>

      {/* Progression & Arena Scaffolding */}
      <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-white font-semibold">
            <Zap className="w-4 h-4 text-indigo-400" />
            <span>Algorithm Mastery Track</span>
          </div>
          <span className="text-xs font-mono text-slate-400">Stage 1: Foundation Completed</span>
        </div>

        <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-full w-1/4 rounded-full transition-[width] duration-300 ease-out"></div>
        </div>

        <p className="text-xs text-slate-400">
          Solve string matching challenges (Naive, KMP, Rabin-Karp, Boyer-Moore) to earn experience points,
          increase your challenger level, and rise on the global leaderboard.
        </p>
      </div>
    </div>
  );
};
