import AuthForm from '../components/AuthForm';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const { signup } = useAuth();
  return (
    <AuthForm title="Sign up" onSubmit={signup} footer={{ to: '/login', label: 'Have an account? Log in' }}
      fields={[
        { name: 'username', label: 'Username', autoComplete: 'username' },
        { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
        { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password' },
      ]} />
  );
}
