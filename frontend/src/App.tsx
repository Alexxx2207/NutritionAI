import { useEffect, useState } from 'react';
import { Navigate, NavLink, Route, Routes } from 'react-router';
import { getHealth } from './api';
import ChatPage from './chat/ChatPage';
import DiaryPage from './diary/DiaryPage';
import GoalsPage from './diary/GoalsPage';
import TodayPage from './diary/TodayPage';

const TABS = [
  { to: '/diary', label: 'Дневник' },
  { to: '/today', label: 'Днес' },
  { to: '/assistant', label: 'Асистент' },
  { to: '/goals', label: 'Цели' },
];

function ApiStatus() {
  const [status, setStatus] = useState('…');
  useEffect(() => {
    getHealth()
      .then((h) => setStatus(h.db === 'ok' ? 'ok' : 'няма база'))
      .catch(() => setStatus('няма връзка'));
  }, []);
  return <span className="api-status">API: {status}</span>;
}

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <strong>NAI</strong>
        <ApiStatus />
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to="/today" replace />} />
          <Route path="/diary" element={<DiaryPage />} />
          <Route path="/today" element={<TodayPage />} />
          <Route path="/assistant" element={<ChatPage />} />
          <Route path="/goals" element={<GoalsPage />} />
        </Routes>
      </main>
      <nav className="tabs">
        {TABS.map((t) => (
          <NavLink key={t.to} to={t.to}>
            {t.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
