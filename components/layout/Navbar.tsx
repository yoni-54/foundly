import { auth0 } from "@/lib/auth0";
import NavbarClient from "@/components/layout/NavbarClient";
import { cookies } from "next/headers";

export default async function Navbar() {
  const [session, cookieStore] = await Promise.all([
    auth0.getSession(),
    cookies(),
  ]);

  return (
    <NavbarClient
      isLoggedIn={Boolean(session)}
      showLoginToastInitially={
        cookieStore.get("foundly-login-success")?.value === "true"
      }
      showLogoutToastInitially={
        cookieStore.get("foundly-logout-success")?.value === "true"
      }
    />
  );
}
