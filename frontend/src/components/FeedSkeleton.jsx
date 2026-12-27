import { Card, CardContent, Skeleton, Stack } from '@mui/material';
export default function FeedSkeleton() {
  return (
    <Stack spacing={2} aria-busy="true">
      {[0, 1, 2].map((i) => (
        <Card key={i}>
          <CardContent>
            <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
              <Skeleton variant="circular" width={40} height={40} />
              <Skeleton width={140} />
            </Stack>
            <Skeleton />
            <Skeleton width="70%" />
            <Skeleton variant="rounded" height={160} />
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
}
