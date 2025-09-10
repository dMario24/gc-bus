import NextAuth, { AuthOptions } from 'next-auth';
import { PrismaAdapter } from '@auth/prisma-adapter';
import CredentialsProvider from 'next-auth/providers/credentials';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { User } from '@prisma/client';

export const authOptions: AuthOptions = {
  // Use Prisma Adapter to connect NextAuth with the database
  adapter: PrismaAdapter(prisma),
  // Configure one or more authentication providers
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'text', placeholder: 'test@test.com' },
        password: { label: 'Password', type: 'password' },
      },
      // This function is where you handle the actual authentication
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password are required');
        }

        // Find the user in the database
        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user || !user.password) {
          throw new Error('No user found with this email');
        }

        // Check if the password is correct
        const isValidPassword = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isValidPassword) {
          throw new Error('Invalid password');
        }

        // Return the user object if everything is correct
        // The user object will be encoded in the JWT
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  // Define the session strategy
  session: {
    strategy: 'jwt',
  },
  // Callbacks are used to control what happens when an action is performed
  callbacks: {
    // This callback is called whenever a JWT is created or updated.
    async jwt({ token, user }) {
      // If `user` object exists, it means it's the sign-in event.
      // We are adding the user's role and id to the token.
      if (user) {
        const u = user as User;
        token.role = u.role;
        token.uid = u.id;
      }
      return token;
    },
    // This callback is called whenever a session is checked.
    async session({ session, token }) {
      // We are adding the role and id from the token to the session object.
      // This makes it available on the client side.
      if (session.user) {
        session.user.role = token.role;
        session.user.id = token.uid;
      }
      return session;
    },
  },
  // Secret for signing the JWT.
  // In production, this should be a strong, randomly generated string
  // stored in an environment variable.
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: '/login', // Custom login page
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
