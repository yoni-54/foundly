import { NextResponse } from "next/server";
import { auth0 } from "@/lib/auth0";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const session = await auth0.getSession();

  if (!session) {
    return NextResponse.json(
      { error: "You must be logged in." },
      { status: 401 },
    );
  }

  try {
    const supabase = await createServerSupabaseClient(true);
    const refreshedSession = await auth0.getSession();
    const idToken = refreshedSession?.tokenSet.idToken;

    if (!supabase || !refreshedSession || !idToken) {
      return NextResponse.json(
        { error: "Authentication token not found. Please sign in again." },
        { status: 401 },
      );
    }

    const userId = refreshedSession.user.sub;
    await supabase.from("profiles").upsert({
      user_id: userId,
      name: refreshedSession.user.name,
      picture: refreshedSession.user.picture,
    });

    const [
      { data: profiles, error: profilesError },
      { data: messages, error },
    ] = await Promise.all([
      supabase.from("profiles").select("user_id, name, picture"),
      supabase
        .from("messages")
        .select("*")
        .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
        .order("created_at", { ascending: true }),
    ]);

    if (error || profilesError) {
      console.error("MESSAGE LOAD ERROR:", error ?? profilesError);
      return NextResponse.json(
        { error: "Could not load messages." },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        messages: messages ?? [],
        profiles: profiles ?? [],
        idToken,
      },
      {
        headers: { "Cache-Control": "private, no-store" },
      },
    );
  } catch (error) {
    console.error("MESSAGE AUTH ERROR:", error);
    return NextResponse.json(
      { error: "Could not renew your session. Please sign in again." },
      { status: 401 },
    );
  }
}

export async function POST(request: Request) {
  const session = await auth0.getSession();

  if (!session) {
    return NextResponse.json(
      { error: "You must be logged in." },
      { status: 401 },
    );
  }

  let supabase;

  try {
    supabase = await createServerSupabaseClient(true);
  } catch (error) {
    console.error("MESSAGE AUTH ERROR:", error);
    return NextResponse.json(
      { error: "Could not renew your session. Please sign in again." },
      { status: 401 },
    );
  }

  if (!supabase) {
    return NextResponse.json(
      { error: "Authentication token not found." },
      { status: 401 },
    );
  }

  const { item_id, receiver_id, message } = await request.json();

  if ((!item_id && !receiver_id) || !message?.trim()) {
    return NextResponse.json(
      { error: "Recipient and message are required." },
      { status: 400 },
    );
  }

  const senderId = session.user.sub;

  let receiverId = receiver_id;

  // Contact Poster flow
  if (item_id) {
    const { data: item, error: itemError } = await supabase
      .from("items")
      .select("user_id")
      .eq("id", item_id)
      .single();

    if (itemError || !item) {
      return NextResponse.json({ error: "Item not found." }, { status: 404 });
    }

    receiverId = item.user_id;
  }

  if (receiverId === senderId) {
    return NextResponse.json(
      { error: "You cannot message yourself." },
      { status: 400 },
    );
  }

  const { data: newMessage, error: messageError } = await supabase
    .from("messages")
    .insert({
      item_id: item_id || null,
      sender_id: senderId,
      receiver_id: receiverId,
      message: message.trim(),
    })
    .select()
    .single();

  if (messageError) {
    console.error("MESSAGE ERROR:", messageError);

    return NextResponse.json(
      { error: "Failed to send message." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    success: true,
    message: newMessage,
  });
}
