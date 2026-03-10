import { type User } from 'firebase/auth';
import { Card, CardHeader, CardContent } from '../components/ui/card';

export default function UserCard({ user }: Readonly<{ user: User }>) {
  return (
    /* Profile Information */
    <Card>
      <CardHeader>
        <div className="flex space-x-8 justify-between">
          <div className="">
            <h3 className="font-semibold tracking-wide">Account information</h3>
            <p className="text-sm text-muted-foreground">
              Your account details
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 md:grid md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-primary mb-2">
            Email
          </label>
          <p className="text-muted-foreground">{user.email}</p>
        </div>

        <div className="">
          <div className="text-primary mb-1 font-medium">Email Verified:</div>
          <div
            className={
              user.emailVerified
                ? 'text-green-600 font-bold tracking-wide'
                : 'text-red-600 font-bold tracking-wide'
            }
          >
            {user.emailVerified ? 'Yes' : 'No'}
          </div>
        </div>

        <div className="">
          <div className="text-primary mb-1 font-medium">Account Created:</div>
          <div className="text-muted-foreground">
            {user.metadata.creationTime
              ? new Date(user.metadata.creationTime).toLocaleDateString()
              : 'Unknown'}
          </div>
        </div>
        <div className="">
          <div className="text-primary mb-1 font-medium">Last Sign In:</div>
          <div className="text-muted-foreground">
            {user.metadata.lastSignInTime
              ? new Date(user.metadata.lastSignInTime).toLocaleDateString()
              : 'Unknown'}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
