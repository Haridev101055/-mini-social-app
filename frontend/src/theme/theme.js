import { createTheme } from '@mui/material/styles';

export default (mode) =>
  createTheme({
    palette: {
      mode,
      primary: { main: mode === 'light' ? '#2557D6' : '#8FABFF' },
      error: { main: '#E0245E' },
      background: mode === 'light' ? { default: '#EDF1F8', paper: '#FFFFFF' } : { default: '#111827', paper: '#1B2435' },
    },
    shape: { borderRadius: 14 },
    typography: {
      fontFamily: 'Figtree, system-ui, sans-serif',
      h5: { fontWeight: 800 },
      h6: { fontWeight: 800 },
      button: { textTransform: 'none', fontWeight: 700 },
    },
    components: { MuiCard: { defaultProps: { variant: 'outlined' } } },
  });
