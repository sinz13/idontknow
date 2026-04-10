import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import User from "@/models/User";
import { setAuthCookie, signToken } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { message: "Username and password are required" },
        { status: 400 },
      );
    }

    await connectToDatabase();
    const normalizedUsername = String(username).trim().toLowerCase();
    const user = await User.findOne({ username: normalizedUsername });

    if (!user) {
      return NextResponse.json(
        { message: "Invalid username or password" },
        { status: 401 },
      );
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return NextResponse.json(
        { message: "Invalid username or password" },
        { status: 401 },
      );
    }

    const token = signToken({
      userId: user._id.toString(),
      username: user.username,
    });
    await setAuthCookie(token);
    const stats = user.stats ?? { wins: 0, losses: 0, draws: 0, played: 0 };

    return NextResponse.json({
      user: { id: user._id.toString(), username: user.username, stats },
    });
  } catch {
    return NextResponse.json({ message: "Failed to login" }, { status: 500 });
  }
}
