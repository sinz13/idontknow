"use client";

import { FormEvent, useEffect, useState } from "react";

type Stats = {
  wins: number;
  losses: number;
  draws: number;
  played: number;
};

type User = {
  id: string;
  username: string;
  stats: Stats;
};

type RoundResult = {
  playerChoice: "rock" | "paper" | "scissors";
  computerChoice: "rock" | "paper" | "scissors";
  result: "win" | "lose" | "draw";
};

export default function Home() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastRound, setLastRound] = useState<RoundResult | null>(null);

  useEffect(() => {
    const loadMe = async () => {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if (data.user) {
        setUser(data.user);
      }
    };
    void loadMe();
  }, []);

  const handleAuth = async (event: FormEvent) => {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const endpoint = mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message ?? "Authentication failed");
        return;
      }

      setUser(data.user);
      setUsername("");
      setPassword("");
      setMessage(mode === "signup" ? "สมัครสมาชิกสำเร็จ" : "เข้าสู่ระบบสำเร็จ");
    } finally {
      setLoading(false);
    }
  };

  const handlePlay = async (choice: "rock" | "paper" | "scissors") => {
    setMessage("");
    const res = await fetch("/api/game/play", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ choice }),
    });

    const data = await res.json();
    if (!res.ok) {
      setMessage(data.message ?? "Failed to play");
      return;
    }

    setLastRound(data.round);
    setUser((prev) => {
      if (!prev) return prev;
      return { ...prev, stats: data.stats };
    });
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setLastRound(null);
    setMessage("ออกจากระบบแล้ว");
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-6 px-4 py-8">
      <h1 className="text-3xl font-bold">เกมเป่ายิ้งฉุบ (Rock Paper Scissors)</h1>

      {!user ? (
        <section className="rounded-lg border p-4">
          <div className="mb-4 flex gap-2">
            <button
              className={`rounded px-3 py-2 ${mode === "login" ? "bg-black text-white" : "border"}`}
              onClick={() => setMode("login")}
              type="button"
            >
              Login
            </button>
            <button
              className={`rounded px-3 py-2 ${mode === "signup" ? "bg-black text-white" : "border"}`}
              onClick={() => setMode("signup")}
              type="button"
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleAuth} className="flex flex-col gap-3">
            <input
              className="rounded border px-3 py-2"
              placeholder="Username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
            />
            <input
              className="rounded border px-3 py-2"
              placeholder="Password (min 6 chars)"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <button
              className="rounded bg-black px-4 py-2 text-white disabled:opacity-60"
              disabled={loading}
            >
              {loading ? "กำลังดำเนินการ..." : mode === "signup" ? "สมัครสมาชิก" : "เข้าสู่ระบบ"}
            </button>
          </form>
        </section>
      ) : (
        <section className="rounded-lg border p-4">
          <div className="mb-4 flex items-center justify-between">
            <p>
              ผู้เล่น: <strong>{user.username}</strong>
            </p>
            <button
              onClick={handleLogout}
              className="rounded border px-3 py-1"
              type="button"
            >
              Logout
            </button>
          </div>

          <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <StatCard label="Played" value={user.stats.played} />
            <StatCard label="Wins" value={user.stats.wins} />
            <StatCard label="Losses" value={user.stats.losses} />
            <StatCard label="Draws" value={user.stats.draws} />
          </div>

          <div className="flex flex-wrap gap-2">
            <button onClick={() => handlePlay("rock")} className="rounded border px-3 py-2">
              Rock
            </button>
            <button onClick={() => handlePlay("paper")} className="rounded border px-3 py-2">
              Paper
            </button>
            <button
              onClick={() => handlePlay("scissors")}
              className="rounded border px-3 py-2"
            >
              Scissors
            </button>
          </div>

          {lastRound && (
            <div className="mt-4 rounded bg-zinc-100 p-3">
              <p>คุณเลือก: {lastRound.playerChoice}</p>
              <p>คอมเลือก: {lastRound.computerChoice}</p>
              <p>
                ผลลัพธ์:{" "}
                <strong>
                  {lastRound.result === "win"
                    ? "ชนะ"
                    : lastRound.result === "lose"
                      ? "แพ้"
                      : "เสมอ"}
                </strong>
              </p>
            </div>
          )}
        </section>
      )}

      {message && <p className="rounded bg-yellow-100 px-3 py-2 text-sm">{message}</p>}
      {!user && (
        <p className="text-sm text-zinc-600">
          ข้อมูลสถิติจะถูกเก็บใน MongoDB เมื่อคุณเล่นเกมหลังล็อกอิน
        </p>
      )}
      {user && user.stats.played === 0 && (
        <p className="text-sm text-zinc-600">เริ่มเล่นได้เลย คะแนนจะบันทึกลงฐานข้อมูลทันที</p>
      )}
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded border p-2 text-center">
      <p className="text-sm text-zinc-600">{label}</p>
      <p className="text-xl font-semibold">{value}</p>
    </div>
  );
}
