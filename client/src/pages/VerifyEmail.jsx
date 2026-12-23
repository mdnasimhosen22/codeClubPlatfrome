import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { authApi } from '../api/auth.js';
import { errorMessage } from '../api/client.js';
import Spinner from '../components/ui/Spinner.jsx';
import Alert from '../components/ui/Alert.jsx';
import Card from '../components/ui/Card.jsx';

/**
 * Email verification page. Reads ?token= from the emailed link and confirms it.
 */
export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const [state, setState] = useState('loading'); // loading | success | error
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setState('error');
      setMessage('Verification token is missing.');
      return;
    }
    authApi
      .verifyEmail(token)
      .then((data) => {
        setState('success');
        setMessage(data.message);
      })
      .catch((err) => {
        setState('error');
        setMessage(errorMessage(err));
      });
  }, [token]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4">
      <Card className="w-full p-8 text-center">
        {state === 'loading' && <Spinner label="Verifying your email..." />}
        {state === 'success' && (
          <>
            <Alert type="success">{message}</Alert>
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              Your account now awaits admin approval. You'll be able to log in once approved.
            </p>
            <Link to="/login" className="btn-primary mt-6 w-full">Go to login</Link>
          </>
        )}
        {state === 'error' && (
          <>
            <Alert type="error">{message}</Alert>
            <Link to="/" className="btn-secondary mt-6 w-full">Back to home</Link>
          </>
        )}
      </Card>
    </div>
  );
}
