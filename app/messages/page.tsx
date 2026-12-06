import { auth0 } from "@/lib/auth0";
import { redirect } from "next/navigation";
import MessagesClient from "./MessagesClient";

export default async function MessagesPage() {
  const session = await auth0.getSession();

  if (!session) {
    redirect("/auth/login");
  }

  const userId = session.user.sub;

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

        <MessagesClient messages={[]} currentUserId={userId} profiles={[]} />
      </div>
    </main>
  );
}
