import { type User } from 'firebase/auth';
import { useState, useEffect, useCallback } from 'react';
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
import { Label } from '../components/ui/label';
import { cn } from '../lib/utils';
import { db } from '../config/firebase';
import { getDoc, doc, setDoc } from 'firebase/firestore';
import NoIcon from '@/components/ui/NoIcon';

export default function ProfileForm({ user }: Readonly<{ user: User }>) {
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [successText, setSuccessText] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const [dbData, setDbData] = useState({
    displayName: '',
    photoURL: '',
    redirectURL: '',
    address: '',
    phone: '',
  });

  const [profileData, setProfileData] = useState({
    displayName: '',
    photoURL: '',
    redirectURL: '',
    address: '',
    phone: '',
  });

  useEffect(() => {
    getDoc(doc(db, 'locations', user.uid))
      .then((doc) => {
        const data = doc.data();
        if (!data) {
          return;
        }
        const dbData = {
          displayName: data?.displayName || '',
          photoURL: data?.photoURL || '',
          redirectURL: data?.redirectURL || '',
          address: data?.address || '',
          phone: data?.phone || '',
        };
        setDbData(dbData);
        setProfileData(structuredClone(dbData));
      })
      .catch((err) => {
        console.log({ err });
      });
  }, [user]);

  const handleEdit = () => {
    setIsEditing(true);
    setErrorText('');
    setSuccessText('');
  };

  const handleCancel = () => {
    setIsEditing(false);
    setProfileData(structuredClone(dbData));
    setErrorText('');
    setSuccessText('');
  };

  const getErrorText = useCallback((data: typeof profileData) => {
    if (!data.displayName) {
      return 'Location name is required';
    }
    if (!data.redirectURL) {
      return 'Redirect URL is required';
    }

    const isValidUrl = (url: string) => {
      if (URL.parse(url)) {
        return true;
      }
      if (!url.toLowerCase().match(/^https?:/)) {
        const https = `https://${url}`;
        const http = `http://${url}`;
        if (URL.parse(https) || URL.parse(http)) {
          return true;
        }
      }
      return false;
    };

    if (data.photoURL && !isValidUrl(data.photoURL)) {
      return 'Invalid logo URL';
    }
    if (!isValidUrl(data.redirectURL)) {
      return 'Invalid redirect URL';
    }

    return '';
  }, []);

  const handleProfileUpdate = async () => {
    setIsSubmitted(true);

    const errorText = getErrorText(profileData);
    if (errorText) {
      setErrorText(errorText);
      return;
    }

    setErrorText('');
    setSuccessText('');
    setIsLoading(true);

    try {
      const newDbData = {
        displayName: profileData.displayName || '',
        photoURL: profileData.photoURL || '',
        redirectURL: profileData.redirectURL || '',
        address: profileData.address || '',
        phone: profileData.phone || '',
      };
      await setDoc(doc(db, 'locations', user.uid), newDbData);
      setDbData(structuredClone(newDbData));
      setSuccessText('Profile updated successfully!');
      setIsEditing(false);

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessText(''), 3000);
    } catch (error) {
      console.error('Error updating profile:', error);
      setErrorText('Failed to update profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="py-8 px-4">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="mb-2">Profile Information</CardTitle>
            <CardDescription>View and edit details here</CardDescription>
          </div>
          {!isEditing && (
            <Button
              onClick={handleEdit}
              variant="outline"
              size="sm"
              className="ring ring-accent-foreground"
            >
              Edit Profile
            </Button>
          )}
        </div>
        {errorText && <p className="text-red-500 text-sm">{errorText}</p>}
        {successText && <p className="text-green-500 text-sm">{successText}</p>}
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Avatar Section */}
        <div className="flex flex-col space-y-4 items-center">
          <div className="relative">
            {profileData.photoURL ? (
              <img
                src={profileData.photoURL}
                alt="Profile"
                className="w-24 h-24 object-cover"
              />
            ) : (
              <>
                <NoIcon />
                <p className="pt-5 text-muted-foreground text-sm text-center">
                  No logo set
                </p>
              </>
            )}
          </div>
        </div>

        {/* Profile Fields */}
        <div className="space-y-6 mt-10 space-x-8">
          <div className={cn('flex flex-col', isEditing && 'gap-2 w-full')}>
            <Label htmlFor="displayName">Location Name</Label>
            {isEditing ? (
              <Input
                id="displayName"
                type="text"
                className="bg-secondary"
                value={profileData.displayName}
                onChange={(e) => {
                  const data = {
                    ...profileData,
                    displayName: e.target.value,
                  };
                  if (isSubmitted) {
                    setErrorText(getErrorText(data));
                  }
                  setProfileData(data);
                }}
                placeholder="Enter location name"
              />
            ) : (
              <p className="text-muted-foreground py-2 rounded-md">
                {profileData.displayName || 'Not set'}
              </p>
            )}
          </div>
          <div className={cn('flex flex-col', isEditing && 'gap-2 w-full')}>
            <Label htmlFor="address">Address</Label>
            {isEditing ? (
              <Input
                id="address"
                type="text"
                className="bg-secondary"
                value={profileData.address}
                onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                placeholder="Enter address"
              />
            ) : (
              <p className="text-muted-foreground py-2 rounded-md">
                {profileData.address || 'Not set'}
              </p>
            )}
          </div>
          <div className={cn('flex flex-col', isEditing && 'gap-2 w-full')}>
            <Label htmlFor="phone">Phone</Label>
            {isEditing ? (
              <Input
                id="phone"
                type="tel"
                className="bg-secondary"
                value={profileData.phone}
                onChange={(e) => {
                  const value = e.target.value.replace(/[^\d+\-() ]/g, '');
                  setProfileData({ ...profileData, phone: value });
                }}
                placeholder="+1 (234) 567-8900"
              />
            ) : (
              <p className="text-muted-foreground py-2 rounded-md">
                {profileData.phone || 'Not set'}
              </p>
            )}
          </div>
          <div className={cn('flex flex-col mx-auto', isEditing && 'gap-2')}>
            <Label htmlFor="locationId">Location ID</Label>
            {isEditing ? (
              <Input
                id="locationId"
                type="text"
                disabled={true}
                value={user.uid}
                className="bg-secondary"
                placeholder="Location ID"
              />
            ) : (
              <p className="text-muted-foreground py-2 rounded-md">
                {user.uid || 'Not set'}
              </p>
            )}
            {user.uid && (
              <a
                href={`${window.location.protocol}//${window.location.host}?id=${user.uid}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 hover:text-blue-700 underline text-sm mt-1"
              >
                {window.location.host}?id={user.uid}
              </a>
            )}
          </div>
          <div className={cn('flex flex-col mx-auto', isEditing && 'gap-2')}>
            <Label htmlFor="redirectURL">5 Star Redirect URL</Label>
            {isEditing ? (
              <Input
                id="redirectURL"
                type="url"
                value={profileData.redirectURL}
                className="bg-secondary"
                onChange={(e) => {
                  const data = {
                    ...profileData,
                    redirectURL: e.target.value,
                  };
                  if (isSubmitted) {
                    setErrorText(getErrorText(data));
                  }
                  setProfileData(data);
                }}
                placeholder="Enter redirect URL"
              />
            ) : (
              <p className="text-muted-foreground py-2 rounded-md break-all">
                {profileData.redirectURL || 'Not set'}
              </p>
            )}
          </div>
          <div className={cn('flex flex-col mx-auto', isEditing && 'gap-2')}>
            <Label htmlFor="photoURL">Logo URL</Label>
            {isEditing ? (
              <Input
                id="photoURL"
                type="url"
                value={profileData.photoURL}
                className="bg-secondary"
                onChange={(e) => {
                  const data = {
                    ...profileData,
                    photoURL: e.target.value,
                  };
                  if (isSubmitted) {
                    setErrorText(getErrorText(data));
                  }
                  setProfileData(data);
                }}
                placeholder="Enter logo URL (optional)"
              />
            ) : (
              <p className="text-muted-foreground py-2 rounded-md break-all">
                {profileData.photoURL || 'Not set'}
              </p>
            )}
          </div>
        </div>
      </CardContent>
      {isEditing && (
        <CardFooter className="flex flex-col-reverse sm:flex-row gap-2 items-stretch">
          <Button
            onClick={handleCancel}
            variant="outline"
            className="flex-1 ring ring-accent-foreground"
          >
            Cancel
          </Button>
          <Button
            onClick={handleProfileUpdate}
            disabled={isLoading}
            className="flex-1"
          >
            {isLoading ? 'Updating...' : 'Save Changes'}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
