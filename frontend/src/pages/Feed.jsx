import { Avatar, Card, CardContent, CardHeader, Chip, Link as MuiLink, Stack, Typography } from '@mui/material';
import { Link, useSearchParams } from 'react-router-dom';
import PostList from '../components/PostList';

// Public, read-only examples available to every visitor.
const sampleUsers = [
  {
    id: 'maya-chen', name: 'Maya Chen', initials: 'MC', color: '#6D4C41',
    bio: 'Illustrator, sketchbook collector, and coffee enthusiast.',
    posts: [
      'Morning coffee and a new sketchbook. What are you creating this week?',
      'Finished a set of little botanical drawings today. The fern was my favorite.',
    ],
  },
  {
    id: 'arjun-rao', name: 'Arjun Rao', initials: 'AR', color: '#1565C0',
    bio: 'Weekend photographer and neighborhood explorer.',
    posts: [
      'Took the long way home through the park today. The sunset was worth it!',
      'Found a quiet trail by the lake this morning. Adding it to my weekend walking list.',
    ],
  },
  {
    id: 'nina-brooks', name: 'Nina Brooks', initials: 'NB', color: '#6A1B9A',
    bio: 'Home cook sharing recipes and kitchen experiments.',
    posts: [
      'Just tried a homemade tomato pasta recipe. Next time I am adding fresh basil.',
      'Made a batch of lemon muffins for the neighbors. Saving the recipe for next time!',
    ],
  },
];

function SampleAvatar({ person }) {
  return <Avatar sx={{ bgcolor: person.color }}>{person.initials}</Avatar>;
}

function SamplePost({ person, text }) {
  return (
    <Card component="article">
      <CardHeader
        avatar={<SampleAvatar person={person} />}
        title={<MuiLink component={Link} to={'/?sample=' + person.id}>{person.name}</MuiLink>}
        subheader="Sample user"
        action={<Chip label="Sample" size="small" variant="outlined" />}
        titleTypographyProps={{ fontWeight: 700 }}
      />
      <CardContent sx={{ pt: 0 }}>
        <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{text}</Typography>
      </CardContent>
    </Card>
  );
}

function SampleProfile({ person }) {
  return (
    <Stack spacing={2}>
      <MuiLink component={Link} to="/">Back to feed</MuiLink>
      <Card>
        <CardHeader avatar={<SampleAvatar person={person} />} title={person.name} subheader="Sample profile" />
        <CardContent sx={{ pt: 0 }}><Typography>{person.bio}</Typography></CardContent>
      </Card>
      <Typography variant="h6">Sample posts</Typography>
      {person.posts.map((text) => <SamplePost key={text} person={person} text={text} />)}
    </Stack>
  );
}

export default function Feed() {
  const [params] = useSearchParams();
  const sample = params.get('sample');
  if (sample) {
    const person = sampleUsers.find((user) => user.id === sample);
    return person ? <SampleProfile person={person} /> : <MuiLink component={Link} to="/">Sample profile not found · Back to feed</MuiLink>;
  }
  return (
    <Stack spacing={2}>
      <PostList emptyContent={false} />
      <Stack spacing={2}>
        <Typography variant="body2" color="text.secondary">Sample users and posts · Read-only examples</Typography>
        {sampleUsers.flatMap((person) => person.posts.map((text) => (
          <SamplePost key={person.id + text} person={person} text={text} />
        )))}
      </Stack>
    </Stack>
  );
}
