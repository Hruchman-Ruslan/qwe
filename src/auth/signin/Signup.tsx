import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
} from 'firebase/auth';
import { useState, useCallback, useEffect } from 'react';
import { auth } from '../../config/firebase';

import { Link, useNavigate } from 'react-router-dom';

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

export default function Signup() {
  const navigate = useNavigate();
  const [signUpButtonDisabled, setSignUpButtonDisabled] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const [signupData, setSignupData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  });

  useEffect(() => {
    onAuthStateChanged(auth, function (user) {
      if (user) {
        navigate('/profile', { replace: true });
      }
    });
  }, [navigate]);

  const getErrorText = useCallback((data: typeof signupData) => {
    const { email, password, confirmPassword } = data;
    if (!email || email.length < 4) {
      return 'Please enter a valid email address.';
    }
    if (!password || password.length < 4) {
      return 'Please enter a valid password.';
    }
    if (password !== confirmPassword) {
      return 'Passwords do not must match';
    }
    return '';
  }, []);

  const handleFormChange = (
    old: typeof signupData,
    newEntry: Partial<typeof signupData>,
    submitted: boolean
  ) => {
    const newData = { ...old };
    Object.assign(newData, newEntry);
    setSignupData(newData);
    if (submitted) {
      setErrorText(getErrorText(newData));
    }
  };

  const handleSignUp = useCallback(async () => {
    setSubmitted(true);
    const errorText = getErrorText(signupData);
    setErrorText(errorText);

    if (errorText) return;

    setSignUpButtonDisabled(true);

    const { email, password } = signupData;
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      navigate('/profile');
    } catch (error: any) {
      const { code, message } = error;
      const errorMessages: Record<string, string> = {
        'auth/weak-password': 'The password is too weak.',
        'auth/email-already-in-use':
          'An account with that email already exists.',
      };
      setErrorText(errorMessages[code] || message || '');
      setSignUpButtonDisabled(false);
      console.log(error);
    }
  }, [getErrorText, signupData, navigate]);

  return (
    <Card className="w-full max-w-sm mx-auto mt-12">
      <CardHeader>
        <CardTitle>Sign up</CardTitle>
        <CardDescription>
          Provide an email and password to create your account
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
                value={signupData.email}
                disabled={!!auth.currentUser || signUpButtonDisabled}
                onChange={(e) => {
                  handleFormChange(
                    signupData,
                    { email: e.target.value },
                    submitted
                  );
                }}
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center">
                <Label htmlFor="password">Password</Label>
              </div>
              <Input
                type="password"
                required
                value={signupData.password}
                disabled={!!auth.currentUser || signUpButtonDisabled}
                onChange={(e) => {
                  handleFormChange(
                    signupData,
                    { password: e.target.value },
                    submitted
                  );
                }}
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center">
                <Label htmlFor="repeat-password">Confirm password</Label>
              </div>
              <Input
                type="password"
                required
                value={signupData.confirmPassword}
                disabled={!!auth.currentUser || signUpButtonDisabled}
                onChange={(e) => {
                  handleFormChange(
                    signupData,
                    { confirmPassword: e.target.value },
                    submitted
                  );
                }}
              />
            </div>
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex-col gap-2">
        <Button
          type="submit"
          className="w-full !bg-primary !text-primary-foreground"
          onClick={handleSignUp}
        >
          Sign up
        </Button>
        <div className="py-2">
          Already have an account?
          <Link className="px-2" to="/signin">
            Sign in
          </Link>
        </div>
      </CardFooter>
    </Card>
  );
}
