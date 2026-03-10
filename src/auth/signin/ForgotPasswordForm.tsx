import { useState, useMemo, useEffect } from 'react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Link, useNavigate } from 'react-router-dom';
import { getAuth, sendPasswordResetEmail } from 'firebase/auth';
import { firebaseApp } from '../../config/firebase';
import { cn } from '@/lib/utils';

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const auth = useMemo(() => getAuth(firebaseApp), []);
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((authUser) => {
      if (authUser) {
        navigate('/profile?tab=password', { replace: true });
      }
    });
    return () => unsubscribe();
  }, [auth, navigate]);

  const sendResetEmail = async () => {
    try {
      setMessage('');
      setIsLoading(true);

      const domain = window.location.hostname;
      const protocol = domain === 'localhost' ? 'http' : 'https';
      const port = domain === 'localhost' ? ':5173' : '';
      const continueUrl = `${protocol}://${domain}${port}/signin`;

      await sendPasswordResetEmail(auth, email, {
        url: continueUrl,
      });
      setIsLoading(false);
      setIsSuccess(true);
      setMessage(
        "Reset email sent. Please check your email. Check your spam folder if you don't see it."
      );
    } catch (error) {
      console.log(error);
      setIsLoading(false);
      setIsSuccess(false);
      setMessage('An error occurred. Try again.');
    }
  };

  return (
    <div className="w-full max-w-sm flex flex-col items-stretch mx-auto mt-12">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Reset password</CardTitle>
          <CardDescription>
            Enter your email and we&apos;ll send a password reset link
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form>
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                  }}
                />
              </div>
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex-col gap-2">
          <Button
            type="submit"
            disabled={isLoading}
            onClick={sendResetEmail}
            className="w-full !bg-primary !text-primary-foreground"
          >
            {isLoading ? 'Sending...' : 'Send reset email'}
          </Button>
          <div className="py-2">
            Already have an account?
            <Link className="px-2" to="/signin">
              Sign in
            </Link>
          </div>
        </CardFooter>
      </Card>
      <div
        className={cn(
          'mt-4 p-4 rounded-md',
          !message && 'hidden',
          isSuccess && 'text-green-500 bg-green-50',
          !isSuccess && 'text-red-500 bg-red-50'
        )}
      >
        <p>{message}</p>
      </div>
    </div>
  );
}
