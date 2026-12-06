import { createClient } from "@supabase/supabase-js";
import { auth0 } from "@/lib/auth0";

export async function createServerSupabaseClient(refreshSession = false) {
  let session = await auth0.getSession();

  if (!session) {
    return null;
  }

  if (refreshSession) {
    const idToken = session.tokenSet.idToken;
    let expiresAt = 0;

    try {
      const payload = idToken?.split(".")[1];
      if (payload) {
        const claims = JSON.parse(
          Buffer.from(payload, "base64url").toString("utf8"),
        );
        expiresAt = typeof claims.exp === "number" ? claims.exp : 0;
      }
    } catch {
      expiresAt = 0;
    }

    if (!idToken || expiresAt <= Date.now() / 1000 + 60) {
      await auth0.getAccessToken({ refresh: true });
      session = (await auth0.getSession()) ?? session;
    }
  }

  const idToken = session.tokenSet.idToken;

  if (!idToken) {
    return null;
  }

  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      accessToken: async () => idToken,
    },
  );
}
