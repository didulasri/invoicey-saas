import { auth } from "@clerk/nextjs/server";
import React from "react";

export default async function DashboardPage() {
  const { userId } = await auth();

  return <div>Dashboard User: {userId}</div>;
}
