import { Auth0Client } from "@auth0/nextjs-auth0/server";
import { NextResponse } from "next/server";

export const auth0 = new Auth0Client({
  onCallback: async (error, context) => {
    if (error) {
      return new NextResponse(error.message, { status: 500 });
    }
    if (!context.appBaseUrl) {
      return new NextResponse("Unable to resolve the application URL.", {
        status: 500,
      });
    }

    const destination = new URL(context.returnTo || "/", context.appBaseUrl);
    const response = NextResponse.redirect(destination);
    response.cookies.set("foundly-login-success", "true", {
      httpOnly: false,
      maxAge: 30,
      path: "/",
      sameSite: "lax",
      secure: context.appBaseUrl.startsWith("https://"),
    });
    return response;
  },
  /*Added Resend email send for first time users on the Post Login Action of the Auth0 dashboard */
  session: {
    rolling: true,
    inactivityDuration: 60 * 60 * 24,
    absoluteDuration: 60 * 60 * 24 * 3,
  },
});
