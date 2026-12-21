import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const error = req.nextUrl.searchParams.get("error");

  if (error || !code) {
    return NextResponse.redirect(new URL(`/account?auth_error=${encodeURIComponent(error || "no_code")}`, req.url));
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL("/account?auth_error=missing_google_credentials", req.url));
  }

  const origin = req.nextUrl.origin;
  const redirectUri = `${origin}/api/auth/callback/google`;

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return NextResponse.redirect(new URL("/account?auth_error=token_exchange_failed", req.url));
    }

    const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const userData = await userRes.json();

    const payload = {
      email: userData.email || "",
      name: userData.name || userData.given_name || "Google Patron",
      firstName: userData.given_name || (userData.name ? userData.name.split(" ")[0] : "Google"),
      lastName: userData.family_name || (userData.name ? userData.name.split(" ").slice(1).join(" ") : ""),
    };

    const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
    return NextResponse.redirect(new URL(`/account?google_auth=${encoded}`, req.url));
  } catch {
    return NextResponse.redirect(new URL("/account?auth_error=oauth_failed", req.url));
  }
}
