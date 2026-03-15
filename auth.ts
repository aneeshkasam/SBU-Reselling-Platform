import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth";
import { signInSchema } from "@/lib/validation/user";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/sign-in",
  },
  providers: [
    Credentials({
      name: "SBU Credentials",
      credentials: {
        email: { label: "SBU Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = signInSchema.safeParse(credentials);

        if (!parsed.success) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
          select: {
            id: true,
            name: true,
            email: true,
            passwordHash: true,
            role: true,
            verificationStatus: true,
          } satisfies Prisma.UserSelect,
        });

        if (!user) {
          return null;
        }

        const isValid = await verifyPassword(
          parsed.data.password,
          user.passwordHash,
        );

        if (!isValid) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          verificationStatus: user.verificationStatus,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.verificationStatus = user.verificationStatus;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as
          | "BUYER"
          | "SELLER"
          | "ADMIN";
        session.user.verificationStatus = token.verificationStatus as
          | "PENDING"
          | "VERIFIED"
          | "REJECTED";
      }

      return session;
    },
    authorized({ auth, request }) {
      const isSignedIn = !!auth?.user;
      const isDashboardRoute = request.nextUrl.pathname.startsWith("/dashboard");

      if (isDashboardRoute) {
        return isSignedIn;
      }

      return true;
    },
  },
});
