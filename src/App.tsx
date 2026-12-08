import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './store/authStore';
import { MainLayout } from './layouts/MainLayout';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { BattleArenaPage } from './pages/BattleArena';
import { ComplexityLab } from './pages/ComplexityLab';
import { AlgorithmTheory } from './pages/AlgorithmTheory';
import { Profile } from './pages/Profile';
import { Leaderboard } from './pages/Leaderboard';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Home />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="battle" element={<BattleArenaPage />} />
            <Route path="complexity-lab" element={<ComplexityLab />} />
            <Route path="algorithm-theory" element={<AlgorithmTheory />} />
            <Route path="profile" element={<Profile />} />
            <Route path="leaderboard" element={<Leaderboard />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
