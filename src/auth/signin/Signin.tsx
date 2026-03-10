import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { useState, useEffect, useCallback, type MouseEvent } from 'react';
import { auth } from '../../config/firebase';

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

export default function Signin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signInButtonText, setSignInButtonText] = useState('Login');
  const [errorText, setErrorText] = useState('');
  const navigate = useNavigate();
  const [signInButtonDisabled, setSignInButtonDisabled] = useState(false);

  const signOutHandler = useCallback((e: MouseEvent) => {
    e.preventDefault();
    if (!auth.currentUser) {
      return;
    }
    setSignInButtonDisabled(true);
    setSignInButtonText('Logging out...');
    signOut(auth).then(() => {
      setSignInButtonDisabled(false);
      setSignInButtonText('Login');
    });
  }, []);

  const signInHandler = useCallback(
    (e: MouseEvent) => {
      e.preventDefault();
      if (auth.currentUser) {
        return;
      }

      if (!email || email.length < 4) {
        setErrorText('Please enter an email address.');
        return;
      }
      if (!password || password.length < 4) {
        setErrorText('Please enter a password.');
        return;
      }

      setSignInButtonDisabled(true);
      setSignInButtonText('Logging in...');

      // Login with email and pass.
      signInWithEmailAndPassword(auth, email, password)
        .then(function () {
          navigate('/profile', { replace: true });
        })
        .catch(function (error) {
          const { code, message } = error;

          const errorMessages: Record<string, string> = {
            'auth/invalid-credential': 'Incorrect email or password.',
            'auth/invalid-email': 'Please enter a valid email address.',
          };

          setErrorText(errorMessages[code] || message);
          console.log(error);

          setSignInButtonDisabled(false);
          setSignInButtonText('Login');
        });
    },
    [email, password, navigate, setErrorText]
  );

  const toggleSignIn = useCallback(
    (e: MouseEvent) => {
      if (auth.currentUser) {
        signOutHandler(e);
      } else {
        signInHandler(e);
      }
    },
    [signOutHandler, signInHandler]
  );

  // Listening for auth state changes.
  useEffect(() => {
    onAuthStateChanged(auth, function (user) {
      if (user) {
        navigate('/profile', { replace: true });
      }
    });
  }, [navigate]);

  return (
    <Card className="w-full max-w-sm mx-auto mt-12">
      <CardHeader>
        <CardTitle>Login to your account</CardTitle>
        <CardDescription>
          Enter your email below to login to your account
        </CardDescription>
        {errorText && <p className="text-red-300 text-sm">{errorText}</p>}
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
                disabled={!!auth.currentUser || signInButtonDisabled}
                onChange={(e) => {
                  setEmail(e.target.value);
                }}
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center">
                <Label htmlFor="password">Password</Label>
                <Link
                  to="/forgot-password"
                  className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                >
                  Forgot your password?
                </Link>
              </div>
              <Input
                type="password"
                required
                disabled={!!auth.currentUser || signInButtonDisabled}
                onChange={(e) => {
                  setPassword(e.target.value);
                }}
              />
            </div>
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex-col gap-2">
        <Button
          type="submit"
          onClick={toggleSignIn}
          className="w-full !bg-primary !text-primary-foreground"
        >
          {signInButtonText}
        </Button>
        <div className="py-2">
          Need an account?
          <Link className="px-2" to="/signup">
            Sign up
          </Link>
        </div>
      </CardFooter>
    </Card>
  );
}
