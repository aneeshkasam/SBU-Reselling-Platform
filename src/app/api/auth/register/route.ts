import { NextResponse } from "next/server";

import type { Prisma } from "@/generated/prisma/client";
import { hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { signUpSchema } from "@/lib/validation/user";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = signUpSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid registration data",
        details: parsed.error.flatten(),
      },
      { status: 400 },
    );
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });

  if (existingUser) {
    return NextResponse.json(
      { error: "An account with this email already exists" },
      { status: 409 },
    );
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const userCreateData = {
    name: parsed.data.fullName,
    email: parsed.data.email,
    passwordHash,
    verification: {
      create: {
        schoolEmail: parsed.data.email,
      },
    },
  } satisfies Prisma.UserCreateInput;

  const user = await prisma.user.create({
    data: userCreateData,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      verificationStatus: true,
    },
  });

  return NextResponse.json({ user }, { status: 201 });
}
