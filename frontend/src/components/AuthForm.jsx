import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Alert, Button, Card, CardContent, Stack, TextField, Typography } from '@mui/material';
import { errorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function AuthForm({ title, fields, onSubmit, footer }) {
  const { user } = useAuth();
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage('');
    try {
      await onSubmit(values);
    } catch (err) {
      const list = err.response?.data?.errors;
      if (list) setErrors(Object.fromEntries(list.map((x) => [x.field, x.message])));
      else setMessage(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardContent>
        <Stack component="form" spacing={2} onSubmit={submit}>
          <Typography variant="h5">{title}</Typography>
          {message && <Alert severity="error">{message}</Alert>}
          {fields.map((f) => (
            <TextField key={f.name} required {...f} value={values[f.name] || ''}
              onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
              error={Boolean(errors[f.name])} helperText={errors[f.name]} />
          ))}
          <Button type="submit" variant="contained" size="large" disabled={busy}>{title}</Button>
          <Button component={Link} to={footer.to}>{footer.label}</Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
