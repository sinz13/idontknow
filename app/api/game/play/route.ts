import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getTokenPayloadFromCookie } from "@/lib/auth";
import User from "@/models/User";

const choices = ["rock", "paper", "scissors"] as const;
type Choice = (typeof choices)[number];

function pickComputerChoice(): Choice {
  return choices[Math.floor(Math.random() * choices.length)];
}

function decideResult(player: Choice, computer: Choice) {
  if (player === computer) return "draw";
  if (
    (player === "rock" && computer === "scissors") ||
    (player === "paper" && computer === "rock") ||
    (player === "scissors" && computer === "paper")
  ) {
    return "win";
  }
  return "lose";
}

export async function POST(request: Request) {
  const payload = await getTokenPayloadFromCookie();
  if (!payload) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { choice } = await request.json();
  if (!choices.includes(choice)) {
    return NextResponse.json({ message: "Invalid choice" }, { status: 400 });
  }

  await connectToDatabase();
  const user = await User.findById(payload.userId);
  if (!user) {
    return NextResponse.json({ message: "User not found" }, { status: 404 });
  }

  const playerChoice = choice as Choice;
  const computerChoice = pickComputerChoice();
  const result = decideResult(playerChoice, computerChoice);
  const stats = user.stats ?? { wins: 0, losses: 0, draws: 0, played: 0 };

  stats.played += 1;
  if (result === "win") stats.wins += 1;
  if (result === "lose") stats.losses += 1;
  if (result === "draw") stats.draws += 1;
  user.stats = stats;
  await user.save();

  return NextResponse.json({
    round: {
      playerChoice,
      computerChoice,
      result,
    },
    stats,
  });
}
