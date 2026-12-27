import MuiAvatar from '@mui/material/Avatar';

// Same formula as the User model, so embedded usernames get the same color without a lookup.
const colorFrom = (name) => {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) % 360;
  const f = (n) => {
    const k = (n + hash / 30) % 12;
    const c = 0.4 - 0.22 * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
};

export default function Avatar({ name = '?', size = 40 }) {
  return (
    <MuiAvatar sx={{ bgcolor: colorFrom(name), color: '#fff', width: size, height: size, fontSize: size * 0.4, fontWeight: 700 }}>
      {name.slice(0, 2).toUpperCase()}
    </MuiAvatar>
  );
}
