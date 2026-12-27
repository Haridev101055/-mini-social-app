import { Box, Typography } from '@mui/material';
export default function EmptyState({ title, hint, action }) {
  return (
    <Box textAlign="center" py={8}>
      <Typography variant="h6">{title}</Typography>
      <Typography color="text.secondary" mb={2}>{hint}</Typography>
      {action}
    </Box>
  );
}
