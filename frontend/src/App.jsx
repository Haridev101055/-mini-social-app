import { useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { Container, CssBaseline, ThemeProvider } from '@mui/material';
import { Toaster } from 'react-hot-toast';
import makeTheme from './theme/theme';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import CreatePostModal from './components/CreatePostModal';
import ProtectedRoute from './components/ProtectedRoute';
import Feed from './pages/Feed';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';

export default function App() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState(() => localStorage.getItem('mode') || 'light');
  const [creating, setCreating] = useState(false);
  const [version, setVersion] = useState(0); // bumping it reloads the feed after a new post

  const toggleMode = () => {
    const next = mode === 'light' ? 'dark' : 'light';
    localStorage.setItem('mode', next);
    setMode(next);
  };

  return (
    <ThemeProvider theme={makeTheme(mode)}>
      <CssBaseline />
      <Toaster position="top-center" />
      <Navbar mode={mode} toggleMode={toggleMode} onCreate={() => (user ? setCreating(true) : navigate('/login'))} />
      <Container component="main" maxWidth="sm" sx={{ pt: 2, pb: 12, px: { xs: 1.5, sm: 3 } }}>
        <Routes>
          <Route path="/" element={<Feed key={`${version}-${user?._id}`} />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/profile" element={<ProtectedRoute><Profile key={version} /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Container>
      {user && (
        <CreatePostModal open={creating} onClose={() => setCreating(false)}
          onCreated={() => {
            setCreating(false);
            setVersion((v) => v + 1);
            navigate('/');
            window.scrollTo(0, 0);
          }} />
      )}
    </ThemeProvider>
  );
}
