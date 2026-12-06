import { NextResponse } from "next/server";
import { auth0 } from "@/lib/auth0";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const session = await auth0.getSession();

  if (!session?.tokenSet?.idToken) {
    return NextResponse.json({ error: "No ID token" }, { status: 401 });
  }

  try {
    await createServerSupabaseClient(true);
  } catch (error) {
    console.error("AUTH TOKEN REFRESH ERROR:", error);
    return NextResponse.json(
      { error: "Could not renew your session. Please sign in again." },
      { status: 401 },
    );
  }

  const refreshedSession = await auth0.getSession();

  return NextResponse.json({
    idToken: refreshedSession?.tokenSet.idToken,
  });
}
