import { Stack, Typography, Box } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';
import PostList from '../components/PostList';

export default function Profile() {
  const { user } = useAuth();
  return (
    <>
      <Stack direction="row" spacing={2} alignItems="center" mb={3}>
        <Avatar name={user.username} size={64} />
        <Box minWidth={0}>
          <Typography variant="h5">{user.username}</Typography>
          <Typography color="text.secondary" noWrap>{user.email}</Typography>
        </Box>
      </Stack>
      <PostList key={user._id} author={user._id} empty={{ title: 'You haven’t posted yet', hint: 'Use the + button to create your first post.' }} />
    </>
  );
}
