import { getAuth } from 'firebase/auth';
import { useState, useMemo, useEffect } from 'react';
import { firebaseApp } from '../config/firebase';
import { Card, CardContent } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import UserCard from './UserCard';
import UpdatePasswordForm from './UpdatePasswordForm';
import ProfileForm from './ProfileForm';
import { useNavigate, useSearchParams } from 'react-router-dom';

export default function UserAccount() {
  const auth = useMemo(() => getAuth(firebaseApp), []);
  const [user, setUser] = useState(auth.currentUser);
  const [searchParams] = useSearchParams();

  const navigate = useNavigate();

  const validTabs = ['password', 'profile', 'account'];
  const tab = searchParams.get('tab');
  const activeTab = validTabs.includes(tab || '') ? tab : 'profile';

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setUser(user);
      if (!user) {
        navigate('/signin', { replace: true });
      }
    });
    return () => unsubscribe();
  }, [auth, navigate]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              Please sign in to view your profile.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="py-8 mx-auto w-full max-w-5xl">
      <div className="mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold dark:text-primary">User Profile</h1>
          <p className="text-muted-foreground mt-2">
            Manage your account settings and preferences
          </p>
        </div>
      </div>
      <Tabs defaultValue={activeTab || 'profile'} className="w-full px-4">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="password">Password</TabsTrigger>
        </TabsList>
        <TabsContent value="profile">
          <ProfileForm user={user} />
        </TabsContent>
        <TabsContent value="account">
          <UserCard user={user} />
        </TabsContent>
        <TabsContent value="password">
          <UpdatePasswordForm user={user} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
