import { Link, useLocation } from 'react-router-dom';
import { AppBar, BottomNavigation, BottomNavigationAction, Box, Button, Container, Fab, IconButton, Paper, Toolbar, Typography } from '@mui/material';
import Home from '@mui/icons-material/Home';
import Add from '@mui/icons-material/Add';
import Person from '@mui/icons-material/Person';
import DarkMode from '@mui/icons-material/DarkMode';
import LightMode from '@mui/icons-material/LightMode';
import Logout from '@mui/icons-material/Logout';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';

export default function Navbar({ mode, toggleMode, onCreate }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  return (
    <>
      <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Container maxWidth="sm" disableGutters>
          <Toolbar sx={{ gap: 0.5 }}>
            <Typography variant="h5" component={Link} to="/" color="primary" sx={{ textDecoration: 'none', mr: 'auto' }}>Social</Typography>
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <Button component={Link} to="/">Feed</Button>
              <Button component={Link} to="/profile">Profile</Button>
            </Box>
            <IconButton onClick={toggleMode} aria-label={mode === 'light' ? 'Use dark mode' : 'Use light mode'}>
              {mode === 'light' ? <DarkMode /> : <LightMode />}
            </IconButton>
            {user ? (
              <>
                <IconButton component={Link} to="/profile" aria-label="Your profile"><Avatar name={user.username} size={32} /></IconButton>
                <IconButton onClick={logout} aria-label="Log out"><Logout /></IconButton>
              </>
            ) : (
              <Button component={Link} to="/login" variant="contained">Log in</Button>
            )}
          </Toolbar>
        </Container>
      </AppBar>
      <Fab color="primary" aria-label="Create post" onClick={onCreate}
        sx={{ position: 'fixed', right: 32, bottom: 32, display: { xs: 'none', sm: 'inline-flex' } }}>
        <Add />
      </Fab>
      <Paper square elevation={8} sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 'appBar', pb: 'env(safe-area-inset-bottom)', display: { sm: 'none' } }}>
        <BottomNavigation showLabels value={pathname}>
          <BottomNavigationAction label="Home" value="/" icon={<Home />} component={Link} to="/" />
          <BottomNavigationAction label="Create" icon={<Fab component="span" size="small" color="primary"><Add /></Fab>} onClick={onCreate} />
          <BottomNavigationAction label="Profile" value="/profile" icon={<Person />} component={Link} to="/profile" />
        </BottomNavigation>
      </Paper>
    </>
  );
}
