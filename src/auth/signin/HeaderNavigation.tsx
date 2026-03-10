import { Link, Outlet, useNavigate, useSearchParams } from 'react-router-dom';
import { firebaseApp } from '../../config/firebase';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { getAuth, onAuthStateChanged, signOut } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { Toaster } from '@/components/ui/sonner';

export default function HeaderNavigation() {
  const auth = useMemo(() => getAuth(firebaseApp), []);
  const [user, setUser] = useState(auth.currentUser);
  const [isUserAdmin, setIsUserAdmin] = useState(false);
  const navigate = useNavigate();
  // ИЗМЕНЕНО: скрываем "Sign in" для посетителей (когда в URL есть ?id=)
  const [searchParams] = useSearchParams();
  const isVisitor = !!searchParams.get('id');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, function (authUser) {
      if (authUser) {
        setUser(authUser);
      } else {
        setUser(null);
      }
    });
    return () => unsubscribe();
  }, [auth]);

  useEffect(() => {
    if (user) {
      const functions = getFunctions();
      const isAdmin = httpsCallable(functions, 'isAdmin');
      isAdmin().then((result) => {
        setIsUserAdmin(!!result.data);
      });
    }
  }, [user, setIsUserAdmin]);

  const signOutHandler = useCallback(() => {
    if (user) {
      signOut(auth);
      navigate('/signin', { replace: true });
    }
  }, [user, auth, navigate]);

  return (
    <>
      <div className="flex space-x-6 px-4">
        {user && (
          <div className="">
            <Link to="/profile">Account</Link>
          </div>
        )}
        {user && (
          <div className="">
            <Link to="/dashboard">Reviews</Link>
          </div>
        )}
        {user && isUserAdmin && (
          <div className="">
            <Link to="/admin">Admin</Link>
          </div>
        )}
        <div className="flex-1"></div>
        <div className="">
          {user ? (
            <Button
              onClick={signOutHandler}
              variant="outline"
              size="sm"
              className="bg-primary text-primary-foreground"
            >
              {user ? 'Log out' : 'Sign in'}
            </Button>
          ) : (
            // ИЗМЕНЕНО: показываем Sign in только если не посетитель
            !isVisitor && <Link to="/signin">Sign in</Link>
          )}
        </div>
      </div>
      <Outlet />
      <Toaster />
    </>
  );
}
