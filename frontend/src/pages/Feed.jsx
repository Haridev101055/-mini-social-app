import PostList from '../components/PostList';

export default function Feed() {
  return <PostList empty={{ title: 'No posts yet', hint: 'Be the first to share something.' }} />;
}
