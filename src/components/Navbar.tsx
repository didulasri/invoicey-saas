"use client";

import React from "react";
import { useUser, SignOutButton } from "@clerk/nextjs";

export default function Navbar() {
  const { user } = useUser();

  return user ? (
    <SignOutButton>
      <button>Logout</button>
    </SignOutButton>
  ) : (
    <a href="/login">Login</a>
  );
}
