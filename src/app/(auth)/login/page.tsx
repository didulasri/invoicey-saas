// app/(auth)/login/page.tsx
import { SignIn } from "@clerk/nextjs";
import React from "react";

export default function LoginPage() {
  return <SignIn />;
}
