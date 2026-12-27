import { Avatar, Card, CardContent, CardHeader, Chip, Stack, Typography } from '@mui/material';
import PostList from '../components/PostList';

const demoPosts = [
  {
    id: 'demo-coffee', name: 'Maya Chen', initials: 'MC', color: '#6D4C41',
    text: 'Morning coffee and a new sketchbook. What are you creating this week?',
  },
  {
    id: 'demo-walk', name: 'Arjun Rao', initials: 'AR', color: '#1565C0',
    text: 'Took the long way home through the park today. The sunset was worth it!',
  },
  {
    id: 'demo-recipe', name: 'Nina Brooks', initials: 'NB', color: '#6A1B9A',
    text: 'Just tried a homemade tomato pasta recipe. Next time I am adding fresh basil.',
  },
];

function DemoFeed() {
  return (
    <Stack spacing={2}>
      <Typography variant="body2" color="text.secondary">
        Sample posts · Read-only examples
      </Typography>
      {demoPosts.map((post) => (
        <Card key={post.id} component="article">
          <CardHeader
            avatar={<Avatar sx={{ bgcolor: post.color }}>{post.initials}</Avatar>}
            title={post.name}
            subheader="Demo post"
            action={<Chip label="Sample" size="small" variant="outlined" />}
            titleTypographyProps={{ fontWeight: 700 }}
          />
          <CardContent sx={{ pt: 0 }}>
            <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{post.text}</Typography>
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
}

export default function Feed() {
  return (
    <Stack spacing={2}>
      <PostList emptyContent={false} />
      <DemoFeed />
    </Stack>
  );
}
