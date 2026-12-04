import Link from "next/link";
import { redirect } from "next/navigation";
import MyItemCard from "@/components/items/MyItemCard";
import { auth0 } from "@/lib/auth0";
import { createServerSupabaseClient } from "@/lib/supabase/server";

function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "F"
  );
}

export default async function ProfilePage() {
  const session = await auth0.getSession();
  if (!session) redirect("/auth/login?returnTo=%2Fprofile");

  const user = session.user;
  const supabase = await createServerSupabaseClient();
  if (!supabase) redirect("/auth/login?returnTo=%2Fprofile");

  const [
    { data: items, error: itemsError },
    { data: messages, error: messagesError },
  ] = await Promise.all([
    supabase
      .from("items")
      .select("id, title, location, type, image_url, created_at")
      .eq("user_id", user.sub)
      .order("created_at", { ascending: false }),
    supabase
      .from("messages")
      .select("id, item_id, sender_id, message, created_at")
      .eq("receiver_id", user.sub)
      .order("created_at", { ascending: false })
      .limit(3),
  ]);

  const userName = user.name || user.email || "Foundly member";
  const myItems = items ?? [];
  const inboxMessages = messages ?? [];
  const senderIds = [...new Set(inboxMessages.map((message) => message.sender_id))];
  const messageItemIds = [
    ...new Set(
      inboxMessages
        .map((message) => message.item_id)
        .filter((itemId): itemId is string => itemId !== null),
    ),
  ];
  const [senderProfilesResult, messageItemsResult] = await Promise.all([
    senderIds.length > 0
      ? supabase
          .from("profiles")
          .select("user_id, name")
          .in("user_id", senderIds)
      : Promise.resolve({ data: [], error: null }),
    messageItemIds.length > 0
      ? supabase
          .from("items")
          .select("id, title")
          .in("id", messageItemIds)
      : Promise.resolve({ data: [], error: null }),
  ]);
  const senderNames = new Map(
    (senderProfilesResult.data ?? []).map((profile) => [
      profile.user_id,
      profile.name,
    ]),
  );
  const messageItemTitles = new Map(
    (messageItemsResult.data ?? []).map((item) => [item.id, item.title]),
  );
  const messageContextError =
    senderProfilesResult.error || messageItemsResult.error;
  /*new ui*/
  return (
    <main className="min-h-screen bg-[#f5f7fa] pb-16 text-[#172033]">
      <section className="bg-[#101d2f] text-white">
        <div className="mx-auto max-w-7xl px-5 pb-9 pt-9 sm:px-8 sm:pb-12 sm:pt-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
            Your Foundly space
          </p>
          <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4 sm:gap-5">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-amber-400 text-xl font-extrabold text-[#101d2f] sm:h-18 sm:w-18">
                {initials(userName)}
              </span>
              <div className="min-w-0">
                <h1 className="truncate text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Hi, {user.name?.split(" ")[0] || "there"}
                </h1>
                <p className="mt-1 truncate text-sm text-slate-300 sm:text-base">
                  {user.email || "Manage your items and messages"}
                </p>
              </div>
            </div>
            <Link
              href="/items/post"
              className="inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-full bg-amber-400 px-5 text-sm font-bold text-[#101d2f] transition hover:bg-amber-300 sm:self-auto"
            >
              <span className="text-lg leading-none" aria-hidden="true">
                +
              </span>{" "}
              Post an item
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <section
          aria-label="Account overview"
          className="-mt-5 grid gap-3 sm:grid-cols-3"
        >
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Your posts</p>
            <p className="mt-2 text-3xl font-extrabold text-[#101d2f]">
              {itemsError ? "—" : myItems.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Items shared with the community
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Lost items</p>
            <p className="mt-2 text-3xl font-extrabold text-[#101d2f]">
              {itemsError
                ? "—"
                : myItems.filter((item) => item.type === "LOST").length}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Posts looking for their way home
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Recent messages
            </p>
            <p className="mt-2 text-3xl font-extrabold text-[#101d2f]">
              {messagesError ? "—" : inboxMessages.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Latest notes to your inbox
            </p>
          </div>
        </section>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <section aria-labelledby="my-items-heading">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
                  Your activity
                </p>
                <h2
                  id="my-items-heading"
                  className="mt-1 text-2xl font-extrabold tracking-tight text-[#101d2f]"
                >
                  My items
                </h2>
              </div>
              <Link
                href="/items"
                className="text-sm font-semibold text-slate-600 transition hover:text-amber-700"
              >
                Browse all items <span aria-hidden="true">→</span>
              </Link>
            </div>
            {itemsError ? (
              <div
                role="alert"
                className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800"
              >
                We couldn’t load your items right now. Please refresh the page
                to try again.
              </div>
            ) : myItems.length === 0 ? (
              <div className="mt-5 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
                <span
                  className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-amber-50 text-2xl text-amber-700"
                  aria-hidden="true"
                >
                  ⌕
                </span>
                <h3 className="mt-4 text-lg font-bold text-[#101d2f]">
                  Your first post can help someone
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  Share an item you lost or found, and give the community the
                  details they need to help.
                </p>
                <Link
                  href="/items/post"
                  className="mt-5 inline-flex rounded-full bg-[#101d2f] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#263b55]"
                >
                  Create a post
                </Link>
              </div>
            ) : (
              <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {myItems.map((item) => (
                  <MyItemCard
                    key={item.id}
                    id={item.id}
                    title={item.title}
                    location={item.location}
                    type={item.type}
                    image_url={item.image_url}
                  />
                ))}
              </div>
            )}
          </section>

          <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            {/*Change the ux here it is vague and doesnt show to who the message
            was sent or received */}
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
                  Stay connected
                </p>

                <h2 className="mt-1 text-xl font-extrabold text-[#101d2f]">
                  Inbox
                </h2>
              </div>
              <Link
                href="/messages"
                aria-label="Open all messages"
                className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-[#101d2f] transition hover:bg-amber-100"
              >
                ↗
              </Link>
            </div>
            {messagesError ? (
              <p
                role="alert"
                className="mt-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800"
              >
                We couldn’t load your messages.
              </p>
            ) : inboxMessages.length === 0 ? (
              <div className="mt-5 rounded-2xl bg-slate-50 px-4 py-6 text-center">
                <p className="text-sm font-semibold text-slate-700">
                  No messages yet
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  When someone contacts you about a post, their message will
                  show up here.
                </p>
              </div>
            ) : (
              <div className="mt-4">
                {messageContextError && (
                  <p
                    role="alert"
                    className="mb-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-800"
                  >
                    Some sender or item details couldn’t be loaded.
                  </p>
                )}
                <div className="divide-y divide-slate-100">
                  {inboxMessages.map((message) => {
                    const senderName =
                      senderNames.get(message.sender_id) || "Foundly member";
                    const itemTitle = message.item_id
                      ? messageItemTitles.get(message.item_id)
                      : undefined;

                    return (
                      <article
                        key={message.id}
                        className="flex gap-3 py-4 first:pt-1 last:pb-1"
                      >
                        <span
                          aria-hidden="true"
                          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#101d2f] text-xs font-bold text-white"
                        >
                          {initials(senderName)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="truncate text-sm font-bold text-[#101d2f]">
                              <span className="font-medium text-slate-500">
                                From{" "}
                              </span>
                              {senderName}
                            </p>
                            <time
                              dateTime={message.created_at}
                              className="shrink-0 text-[11px] text-slate-400"
                            >
                              {new Date(message.created_at).toLocaleDateString(
                                undefined,
                                { month: "short", day: "numeric" },
                              )}
                            </time>
                          </div>
                          {itemTitle && message.item_id && (
                            <Link
                              href={`/items/${message.item_id}`}
                              className="mt-1 block truncate text-xs font-semibold text-amber-800 hover:underline"
                            >
                              About: {itemTitle}
                            </Link>
                          )}
                          <p className="mt-1 line-clamp-3 text-sm leading-5 text-slate-600">
                            {message.message}
                          </p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
            <Link
              href="/messages"
              className="mt-5 flex min-h-11 items-center justify-center rounded-xl border border-slate-200 text-sm font-semibold text-[#101d2f] transition hover:border-amber-300 hover:bg-amber-50"
            >
              Open messages
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
