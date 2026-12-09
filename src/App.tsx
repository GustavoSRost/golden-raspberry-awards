import { Navigate, Route, Routes } from 'react-router';
import Header from './components/organisms/Header';
import Sidebar from './components/organisms/Sidebar';
import Dashboard from './pages/Dashboard';
import MovieList from './pages/MovieList';

export default function App() {
  return (
    <>
      <Header />
      <div className="layout">
        <Sidebar />
        <main className="content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/list" element={<MovieList />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </>
  );
}
