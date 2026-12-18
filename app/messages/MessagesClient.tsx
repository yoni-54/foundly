"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase/client";

type Message = {
  id: string;
  item_id: string | null;
  sender_id: string;
  receiver_id: string;
  message: string;
  created_at: string;
};

type Profile = {
  user_id: string;
  name: string | null;
  picture: string | null;
};

type MessagesClientProps = {
  messages: Message[];
  currentUserId: string;
  profiles: Profile[];
};

async function readJsonResponse(response: Response) {
  const contentType = response.headers.get("content-type") ?? "";

  if (!contentType.includes("json")) {
    throw new Error(
      response.redirected
        ? "Your session may have expired. Please sign in again."
        : `The server returned an unexpected response (${response.status}). Please try again.`,
    );
  }

  return response.json();
}

function ProfileAvatar({
  picture,
  name,
  className,
}: {
  picture: string | null | undefined;
  name: string | null | undefined;
  className: string;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const initial = name?.trim().charAt(0).toUpperCase() || "U";

  if (picture && !imageFailed) {
    return (
      <Image
        src={picture}
        alt={name ?? "User"}
        width={44}
        height={44}
        unoptimized
        className={className}
        onError={() => setImageFailed(true)}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={`${name ?? "User"} profile placeholder`}
      className={`${className} flex items-center justify-center bg-gray-900 text-sm font-semibold text-white`}
    >
      {initial}
    </div>
  );
}

export default function MessagesClient({
  messages,
  currentUserId,
  profiles,
}: MessagesClientProps) {
  const searchParams = useSearchParams();
  const requestedUserId = searchParams.get("user");
  const [selectedUserOverride, setSelectedUserOverride] = useState<string | null | undefined>(undefined);
  const selectedUserId = selectedUserOverride === undefined ? requestedUserId : selectedUserOverride;
  const [message, setMessage] = useState("");
  const [messageList, setMessageList] = useState(messages);
  const [sending, setSending] = useState(false);

  const selectedUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    selectedUserIdRef.current = selectedUserId;
  }, [selectedUserId]);

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | undefined;
    let cancelled = false;

    async function setupRealtime() {
      try {
        const response = await fetch("/api/auth/token");
        const data = await readJsonResponse(response);

        if (!response.ok) {
          throw new Error(
            data.error || "Could not authenticate message updates.",
          );
        }

        if (!data.idToken) {
          throw new Error(
            "Authentication token not found. Please sign in again.",
          );
        }

        if (cancelled) return;

        supabase.realtime.setAuth(data.idToken);

        channel = supabase
          .channel("messages")
          .on(
            "postgres_changes",
            {
              event: "INSERT",
              schema: "public",
              table: "messages",
            },
            (payload) => {
              const newMessage = payload.new as Message;
              const selectedId = selectedUserIdRef.current;

              const belongsToConversation =
                (newMessage.sender_id === currentUserId &&
                  newMessage.receiver_id === selectedId) ||
                (newMessage.sender_id === selectedId &&
                  newMessage.receiver_id === currentUserId);

              if (belongsToConversation) {
                setMessageList((prev) => {
                  if (prev.some((msg) => msg.id === newMessage.id)) {
                    return prev;
                  }

                  return [...prev, newMessage];
                });
              }
            },
          )
          .subscribe();
      } catch (error) {
        console.error("Could not initialize message updates:", error);
      }
    }

    setupRealtime();

    return () => {
      cancelled = true;

      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [currentUserId]);

  const selectedProfile = profiles.find(
    (profile) => profile.user_id === selectedUserId,
  );

  const conversations = useMemo(() => {
    const users = new Map<string, Message>();

    for (const msg of messageList) {
      const otherUserId =
        msg.sender_id === currentUserId ? msg.receiver_id : msg.sender_id;

      users.set(otherUserId, msg);
    }

    return Array.from(users.entries()).reverse();
  }, [messageList, currentUserId]);

  const selectedMessages = messageList.filter((msg) => {
    if (!selectedUserId) return false;

    return (
      (msg.sender_id === currentUserId && msg.receiver_id === selectedUserId) ||
      (msg.sender_id === selectedUserId && msg.receiver_id === currentUserId)
    );
  });

  async function handleSend() {
    if (!message.trim() || !selectedUserId) return;

    setSending(true);

    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          receiver_id: selectedUserId,
          message: message.trim(),
        }),
      });

      const data = await readJsonResponse(response);

      if (!response.ok) {
        alert(data.error || "Failed to send message");
        return;
      }
      setMessageList((prev) => [...prev, data.message]);
      setMessage("");
    } catch (error) {
      console.error(error);
      alert(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="h-[min(720px,calc(100dvh-220px))] min-h-105 overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-[0_24px_80px_-36px_rgba(15,23,42,0.28)] lg:h-[min(720px,calc(100dvh-270px))] lg:min-h-130">
      <div className="flex h-full flex-col lg:flex-row">
        {/* Conversations */}
        <aside
          className={`flex min-h-0 w-full shrink-0 flex-col border-b border-slate-200 bg-[#fbfcfe] lg:w-87.5 lg:border-b-0 lg:border-r ${
            selectedUserId ? "hidden lg:flex" : "flex"
          }`}
        >
          <div className="border-b border-slate-100 px-6 py-6">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.24em] text-amber-600">
              Foundly inbox
            </p>
            <h2 className="text-xl font-bold tracking-tight text-[#101D2F]">
              Conversations
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Pick up where you left off
            </p>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                  ✦
                </div>
                <p className="mt-4 text-sm font-semibold text-slate-700">
                  A little quiet here
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Your conversations will show up once you connect with someone.
                </p>
              </div>
            ) : (
              conversations.map(([userId, latestMessage]) => {
                const profile = profiles.find(
                  (profile) => profile.user_id === userId,
                );

                return (
                  <button
                    key={userId}
                    onClick={() => setSelectedUserOverride(userId)}
                    className={`flex w-full gap-3 border-b border-gray-200 px-5 py-4 text-left transition ${
                      selectedUserId === userId
                        ? "bg-amber-50/60"
                        : "hover:bg-white"
                    }`}
                  >
                    {/* Avatar */}
                    <ProfileAvatar
                      key={`${userId}-${profile?.picture ?? ""}`}
                      picture={profile?.picture}
                      name={profile?.name}
                      className="h-11 w-11 shrink-0 rounded-full object-cover"
                    />

                    {/* Conversation preview */}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#14243b]">
                        {profile?.name ?? "User"}
                      </p>

                      <p className="mt-1 truncate text-xs text-slate-500">
                        {latestMessage.message}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Chat */}
        <section
          className={`min-h-0 min-w-0 flex-1 flex-col ${
            selectedUserId ? "flex" : "hidden lg:flex"
          }`}
        >
          {!selectedUserId ? (
            <div className="flex flex-1 flex-col items-center justify-center bg-amber-50/30 px-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-2xl">
                💬
              </div>

              <h2 className="mt-6 text-xl font-bold tracking-tight text-[#101D2F]">
                Good things start with a conversation
              </h2>

              <p className="mt-2 max-w-sm text-sm text-gray-500">
                Select someone from your inbox and keep the story moving.
              </p>
            </div>
          ) : (
            <>
              {/* Chat header */}
              <div className="sticky top-0 z-10 flex shrink-0 items-center gap-4 border-b border-slate-100 bg-white px-6 py-5">
                <button
                  type="button"
                  onClick={() => setSelectedUserOverride(null)}
                  aria-label="Back to conversations"
                  className="rounded-full p-2 text-slate-600 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 lg:hidden"
                >
                  <span aria-hidden="true">←</span>
                </button>
                <ProfileAvatar
                  key={`${selectedUserId}-${selectedProfile?.picture ?? ""}`}
                  picture={selectedProfile?.picture}
                  name={selectedProfile?.name}
                  className="h-10 w-10 rounded-full object-cover"
                />

                <div>
                  <h2 className="font-bold text-[#101D2F]">
                    {selectedProfile?.name ?? "User"}
                  </h2>

                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{" "}
                    Conversation
                  </p>
                </div>
              </div>

              {/* Messages */}
              <div className="min-h-0 flex-1 overflow-y-auto bg-[#f8fafc] px-5 py-7 sm:px-8">
                <div className="mx-auto max-w-3xl space-y-5">
                  {selectedMessages.map((msg) => {
                    const isMine = msg.sender_id === currentUserId;

                    return (
                      <div
                        key={msg.id}
                        className={`flex w-full ${
                          isMine ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[88%] whitespace-pre-wrap rounded-[22px] px-5 py-3.5 text-sm leading-6 shadow-sm sm:max-w-[75%] ${
                            isMine
                              ? "rounded-br-md bg-[#14243b] text-white"
                              : "rounded-bl-md border border-slate-100 bg-white text-slate-800"
                          }`}
                        >
                          {msg.message}
                          <time
                            className={`mt-1 block text-[9px] leading-none ${isMine ? "text-slate-300" : "text-slate-400"}`}
                          >
                            {new Date(msg.created_at).toLocaleTimeString([], {
                              hour: "numeric",
                              minute: "2-digit",
                            })}
                          </time>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Message input */}
              <div className="sticky bottom-0 z-10 shrink-0 border-t border-slate-100 bg-white p-4 sm:p-5">
                <div className="mx-auto flex max-w-3xl items-end gap-3 rounded-[22px] border border-slate-200 bg-[#f8fafc] p-2 shadow-inner transition focus-within:border-amber-300 focus-within:ring-4 focus-within:ring-amber-100/70">
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                    placeholder="Write a message..."
                    rows={1}
                    className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-3 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                  />

                  <button
                    onClick={handleSend}
                    disabled={sending || !message.trim()}
                    className="shrink-0 rounded-2xl bg-amber-500 px-5 py-3 text-sm font-bold text-[#14243b] shadow-sm transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {sending ? "Sending..." : "Send"}
                  </button>
                </div>

                <p className="mt-2 px-1 text-xs text-gray-400">
                  Press Enter to send · Shift + Enter for a new line
                </p>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}



