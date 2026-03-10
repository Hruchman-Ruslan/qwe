import { useState, useEffect } from 'react';
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  query,
  orderBy,
} from 'firebase/firestore';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { auth, firebaseApp } from '../config/firebase';
import { db } from '../config/firebase';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { useNavigate } from 'react-router-dom';
import NoIcon from '../components/ui/NoIcon';
import { cn } from '@/lib/utils';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { Badge } from '@/components/ui/badge';
import type { User as FirebaseUser } from 'firebase/auth';
import { toast } from 'sonner';

interface User {
  id: string;
  email: string;
  displayName: string;
  photoURL: string;
  redirectURL: string;
}

export default function AdminDashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<User>>({});
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const navigate = useNavigate();
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());

  useEffect(() => {
    const auth = getAuth(firebaseApp);
    const unsubscribe = onAuthStateChanged(auth, (authUser) => {
      setUser(authUser);
      if (!authUser) {
        navigate('/signin', { replace: true });
        return;
      }
      fetchUsers();
    });
    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (!user) {
      return;
    }
    const functions = getFunctions();
    const isAdmin = httpsCallable(functions, 'isAdmin');
    isAdmin().then((result) => {
      if (!result.data) {
        navigate('/profile', { replace: true });
        return;
      }
    }).catch((error) => {
      console.error('Error checking if user is admin:', error);
      navigate('/profile', { replace: true });
    });
  }, [user, navigate]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const usersCollection = collection(db, 'locations');
      const usersSnapshot = await getDocs(
        query(usersCollection, orderBy('displayName'))
      );

      

      const usersData: User[] = [];
      usersSnapshot.forEach((doc) => {
        const data = doc.data();
        usersData.push({
          id: doc.id,
          email: data.email || 'N/A',
          displayName: data.displayName || 'N/A',
          photoURL: data.photoURL || '',
          redirectURL: data.redirectURL || '',
        });
      });

      setUsers(usersData);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (user: User) => {
    if (user.id === auth.currentUser?.uid) {
      alert('You cannot delete yourself.');
      return;
    }
    const prompt =
      'Are you sure you want to delete this user? This action cannot be undone.';
    if (!confirm(prompt)) {
      return;
    }

    const oldUsers = users;
    const newUsers = users.filter((u) => u.id !== user.id);
    setUsers(newUsers);

    const functions = getFunctions();
    const deleteUserFn = httpsCallable(functions, 'deleteUser');

    toast.promise(deleteUserFn({ userId: user.id }), {
      loading: `Delete in progress...`,
      success: `Success! Deleted "${user.displayName}"`,
      error: () => {
        setUsers(oldUsers);
        return 'Delete failed';
      },
    });
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user.id);
    setEditData({
      displayName: user.displayName,
      photoURL: user.photoURL,
      redirectURL: user.redirectURL,
    });
  };

  const handleSaveEdit = async (userId: string) => {
    try {
      await updateDoc(doc(db, 'locations', userId), {
        displayName: editData.displayName,
        photoURL: editData.photoURL,
        redirectURL: editData.redirectURL,
      });

      setUsers(
        users.map((user) =>
          user.id === userId ? { ...user, ...editData } : user
        )
      );

      setEditingUser(null);
      setEditData({});
    } catch (error) {
      console.error('Error updating user:', error);
      alert('Failed to update user. Please try again.');
    }
  };

  const handleCancelEdit = () => {
    setEditingUser(null);
    setEditData({});
  };

  const handleImageError = (userId: string) => {
    setImageErrors((prev) => new Set(prev).add(userId));
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              Please sign in to access this page.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              Loading users...
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="py-8 mx-auto w-full max-w-6xl">
      <Card>
        <CardHeader>
          <CardTitle>Admin Dashboard</CardTitle>
          <CardDescription>
            Manage all users and their information
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {users.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No users found
              </p>
            ) : (
              users.map((user) => (
                <Card key={user.id} className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      {editingUser === user.id ? (
                        <div className="space-y-2">
                          <div>
                            <Label htmlFor={`displayName-${user.id}`}>
                              Location Name
                            </Label>
                            <Input
                              id={`displayName-${user.id}`}
                              value={editData.displayName || ''}
                              onChange={(e) =>
                                setEditData({
                                  ...editData,
                                  displayName: e.target.value,
                                })
                              }
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <Label htmlFor={`photoURL-${user.id}`}>
                              Logo URL
                            </Label>
                            <Input
                              id={`photoURL-${user.id}`}
                              value={editData.photoURL || ''}
                              onChange={(e) =>
                                setEditData({
                                  ...editData,
                                  photoURL: e.target.value,
                                })
                              }
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <Label htmlFor={`redirectURL-${user.id}`}>
                              5 Star Redirect URL
                            </Label>
                            <Input
                              id={`redirectURL-${user.id}`}
                              value={editData.redirectURL || ''}
                              onChange={(e) =>
                                setEditData({
                                  ...editData,
                                  redirectURL: e.target.value,
                                })
                              }
                              className="mt-1"
                            />
                          </div>
                          <div className="flex gap-2 mt-4">
                            <Button
                              onClick={() => handleSaveEdit(user.id)}
                              size="sm"
                            >
                              Save
                            </Button>
                            <Button
                              onClick={handleCancelEdit}
                              variant="outline"
                              size="sm"
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="w-full flex flex-col">
                          <h3 className="font-semibold">
                            {user.displayName}
                            {user.id === auth.currentUser?.uid && (
                              <Badge
                                variant="secondary"
                                className="ml-2 bg-blue-500 text-white dark:bg-blue-600"
                              >
                                you
                              </Badge>
                            )}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            ID: {user.id}
                          </p>
                          <div className="text-sm text-muted-foreground max-w-sm">
                            Redirect&nbsp;URL:&nbsp;
                            {user.redirectURL ? (
                              <a
                                className="text-blue-500 hover:text-blue-700 underline max-w-full block line-clamp-3 !overflow-ellipsis"
                                href={user.redirectURL}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {user.redirectURL.substring(0, 200)}
                                {user.redirectURL.length > 200 ? '...' : ''}
                              </a>
                            ) : (
                              <p className="inline text-muted-foreground">
                                N/A
                              </p>
                            )}
                          </div>
                          {/* <p className="text-sm text-muted-foreground">Redirect&nbsp;URL:&nbsp;{user.redirectURL}</p> */}
                          <div className="mt-2">
                            {user.photoURL && !imageErrors.has(user.id) ? (
                              <img
                                src={user.photoURL}
                                alt="User logo"
                                className="w-16 h-16 object-cover rounded"
                                onError={() => handleImageError(user.id)}
                              />
                            ) : (
                              <div className="w-16 h-16 flex items-center justify-center rounded">
                                <NoIcon />
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                    {editingUser !== user.id && (
                      <div className="flex gap-2 ">
                        <Button
                          onClick={() => handleEditUser(user)}
                          variant="outline"
                          size="sm"
                        >
                          Edit
                        </Button>
                        <Button
                          onClick={() => {
                            if (user.id === auth.currentUser?.uid) return;
                            handleDeleteUser(user);
                          }}
                          variant={
                            user.id === auth.currentUser?.uid
                              ? 'outline'
                              : 'destructive'
                          }
                          size="sm"
                          className={cn(
                            user.id === auth.currentUser?.uid &&
                              'opacity-50 !cursor-not-allowed bg-gray-500 text-white dark:bg-gray-600 pointer-events-none'
                          )}
                        >
                          Delete
                        </Button>
                      </div>
                    )}
                  </div>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
