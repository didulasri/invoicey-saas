import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Routes that REQUIRE login
const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/api/invoices/save(.*)",
  "/api/invoices/download(.*)",
  "/api/user(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  // ✅ add async
  const { userId } = await auth(); // ✅ await auth()

  // Redirect logged-in users away from auth pages
  if (
    userId &&
    (req.nextUrl.pathname.startsWith("/sign-in") ||
      req.nextUrl.pathname.startsWith("/sign-up"))
  ) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  // Protect paid / save / download routes
  if (isProtectedRoute(req) && !userId) {
    const signInUrl = new URL("/sign-in", req.url);
    signInUrl.searchParams.set("redirect_url", req.url);
    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next|.*\\..*).*)"],
};
