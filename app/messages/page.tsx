import { auth0 } from "@/lib/auth0";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import MessagesClient from "./MessagesClient";

export default async function MessagesPage() {
  const session = await auth0.getSession();

  if (!session) {
    redirect("/auth/login");
  }

  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return (
      <main className="min-h-screen p-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Authentication token not found
        </h1>
      </main>
    );
  }

  const userId = session.user.sub;
  await supabase.from("profiles").upsert({
    user_id: userId,
    name: session.user.name,
    picture: session.user.picture,
  });

  const [
    { data: profiles, error: profilesError },
    { data: messages, error: messagesError },
  ] = await Promise.all([
    supabase.from("profiles").select("user_id, name, picture"),
    supabase
      .from("messages")
      .select("*")
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order("created_at", { ascending: true }),
  ]);

  return (
    <main className="min-h-screen bg-[#f7f8fa] px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-amber-600">
            Your Foundly inbox
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#101D2F] sm:text-4xl">
            Messages
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Keep the conversation going and bring lost things home.
          </p>
        </div>

        {profilesError || messagesError ? (
          <p className="text-red-500">
            Could not load messages:{" "}
            {(messagesError ?? profilesError)?.message}
          </p>
        ) : (
          <MessagesClient
            messages={messages ?? []}
            currentUserId={userId}
            profiles={profiles ?? []}
          />
        )}
      </div>
    </main>
  );
}
