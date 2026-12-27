import AuthForm from '../components/AuthForm';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  return (
    <AuthForm title="Log in" onSubmit={login} footer={{ to: '/signup', label: 'New here? Sign up' }}
      fields={[
        { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
        { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
      ]} />
  );
}
