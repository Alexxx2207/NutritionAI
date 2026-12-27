import { Navigate, NavLink, Route, Routes } from 'react-router';
import ChatPage from './chat/ChatPage';
import DiaryPage from './diary/DiaryPage';
import GoalsPage from './diary/GoalsPage';
import TodayPage from './diary/TodayPage';

export default function App() {
  return (
    <>
      <nav>
        <NavLink to="/diary">Дневник</NavLink>
        <NavLink to="/today">Днес</NavLink>
        <NavLink to="/assistant">Асистент</NavLink>
        <NavLink to="/goals">Цели</NavLink>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<Navigate to="/today" replace />} />
          <Route path="/diary" element={<DiaryPage />} />
          <Route path="/today" element={<TodayPage />} />
          <Route path="/assistant" element={<ChatPage />} />
          <Route path="/goals" element={<GoalsPage />} />
        </Routes>
      </main>
    </>
  );
}
