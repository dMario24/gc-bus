'use client';

import { useSession, signIn, signOut } from 'next-auth/react';
import { Button } from '@heroui/react';
import Link from 'next/link';

export default function AuthButtons() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return <p>Loading...</p>;
  }

  if (session) {
    return (
      <div className="flex items-center gap-4">
        <p>
          Signed in as {session.user?.name} ({session.user?.role})
        </p>
        <Button onClick={() => signOut()} color="danger" variant="bordered">
          Sign Out
        </Button>
      </div>
    );
  }

  return (
    <Link href="/login">
      <Button color="primary" variant="solid">
        Sign In
      </Button>
    </Link>
  );
}
