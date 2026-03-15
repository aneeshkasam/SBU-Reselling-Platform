import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      role: "BUYER" | "SELLER" | "ADMIN";
      verificationStatus: "PENDING" | "VERIFIED" | "REJECTED";
    };
  }

  interface User {
    role: "BUYER" | "SELLER" | "ADMIN";
    verificationStatus: "PENDING" | "VERIFIED" | "REJECTED";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "BUYER" | "SELLER" | "ADMIN";
    verificationStatus?: "PENDING" | "VERIFIED" | "REJECTED";
  }
}
