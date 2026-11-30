import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { verifyLoginOtp } from "@/lib/otp";
import { normalizeMobile } from "@/lib/phone";
import { prisma } from "@/lib/prisma";

declare module "next-auth" {
  interface Session {
    user: { id: string; phone: string } & DefaultSession["user"];
  }
  interface User {
    phone?: string;
  }
}

/**
 * Auth.js v5 (SPEC §1 Phase 5): mobile number + OTP, the Moglix login (34-login.png). Credentials
 * sign-in needs JWT sessions; the user row is created on first successful login.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      id: "phone-otp",
      name: "Mobile OTP",
      credentials: { phone: { label: "Mobile number" }, code: { label: "OTP" } },
      async authorize(credentials) {
        const phone = normalizeMobile(String(credentials?.phone ?? ""));
        const code = String(credentials?.code ?? "");
        if (!phone || !(await verifyLoginOtp(phone, code))) return null;
        const user = await prisma.user.upsert({ where: { phone }, update: {}, create: { phone }, select: { id: true, phone: true, name: true, email: true } });
        return { id: user.id, phone: user.phone, name: user.name, email: user.email };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user?.id) {
        token.sub = user.id;
        token.phone = user.phone;
      }
      return token;
    },
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      if (typeof token.phone === "string") session.user.phone = token.phone;
      return session;
    },
  },
});
