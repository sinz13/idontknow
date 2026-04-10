import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getTokenPayloadFromCookie } from "@/lib/auth";
import User from "@/models/User";

export async function GET() {
  const payload = await getTokenPayloadFromCookie();
  if (!payload) {
    return NextResponse.json({ user: null });
  }

  await connectToDatabase();
  const user = await User.findById(payload.userId).select("username stats");
  if (!user) {
    return NextResponse.json({ user: null });
  }

  const stats = user.stats ?? { wins: 0, losses: 0, draws: 0, played: 0 };

  return NextResponse.json({
    user: { id: user._id.toString(), username: user.username, stats },
  });
}
