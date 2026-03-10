import {
  signInWithEmailAndPassword,
  updatePassword,
  type User,
} from 'firebase/auth';
import { useState } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { auth } from '@/config/firebase';

export default function UpdatePasswordForm({ user }: Readonly<{ user: User }>) {
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [successText, setSuccessText] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const getErrorText = (data: typeof passwordData) => {
    const current = data.currentPassword;
    const newPass = data.newPassword;
    const confirmPass = data.confirmPassword;

    if (!newPass || !confirmPass || !current) {
      return 'Please fill in all fields';
    }

    if (newPass !== confirmPass) {
      return 'New and confirm passwords do not match';
    }

    if (newPass.length < 8) {
      return 'New password must be at least 8 characters long';
    }

    if (newPass === current) {
      return 'New password cannot be the same as the current one';
    }

    return '';
  };

  const handlePasswordUpdate = async () => {
    setSubmitted(true);
    const errorText = getErrorText(passwordData);
    setErrorText(errorText);

    if (errorText) return;

    try {
      setIsLoading(true);
      await signInWithEmailAndPassword(
        auth,
        user.email || '',
        passwordData.currentPassword
      );
      await updatePassword(user, passwordData.newPassword);
      setIsLoading(false);
      setSuccessText('Password updated successfully!');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      setErrorText('Failed to update. Please try again.');
      console.error('Error updating password:', error);
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Password Management</CardTitle>
        <CardDescription>Change your account password</CardDescription>
        {errorText && <p className="text-red-300 text-sm">{errorText}</p>}
        {successText && <p className="text-green-500 text-sm">{successText}</p>}
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-primary mb-2">
            Current Password
          </label>
          <Input
            type="password"
            value={passwordData.currentPassword}
            onChange={(e) => {
              const data = {
                ...passwordData,
                currentPassword: e.target.value,
              };
              if (submitted) setErrorText(getErrorText(data));
              setPasswordData(data);
            }}
            placeholder="Enter current password"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-2">
            New Password
          </label>
          <Input
            type="password"
            value={passwordData.newPassword}
            onChange={(e) => {
              const data = {
                ...passwordData,
                newPassword: e.target.value,
              };
              if (submitted) setErrorText(getErrorText(data));
              setPasswordData(data);
            }}
            placeholder="Enter new password"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-primary mb-2">
            Confirm New Password
          </label>
          <Input
            type="password"
            value={passwordData.confirmPassword}
            onChange={(e) => {
              const data = {
                ...passwordData,
                confirmPassword: e.target.value,
              };
              if (submitted) setErrorText(getErrorText(data));
              setPasswordData(data);
            }}
            placeholder="Confirm new password"
          />
        </div>
      </CardContent>
      <CardFooter>
        <Button
          onClick={handlePasswordUpdate}
          disabled={isLoading}
          className="w-full"
        >
          {isLoading ? 'Updating...' : 'Update Password'}
        </Button>
      </CardFooter>
    </Card>
  );
}
