"use client";
import { useState, useEffect } from "react";

interface Standup {
  id: string;
  date: string;
  yesterday: string;
  today: string;
  blockers: string;
  mood: "great" | "good" | "okay" | "bad";
}

const uid = () => Math.random().toString(36).slice(2, 9);
const KEY = "daily-standup-data";
const moods = { great: "🔥", good: "😊", okay: "😐", bad: "😟" };

export default function Home() {
  const [standups, setStandups] = useState<Standup[]>([]);
  const [form, setForm] = useState({ yesterday: "", today: "", blockers: "", mood: "good" as Standup["mood"] });
  const today = new Date().toISOString().split("T")[0];
  const todayEntry = standups.find((s) => s.date === today);

  useEffect(() => { const s = localStorage.getItem(KEY); if (s) setStandups(JSON.parse(s)); }, []);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(standups)); }, [standups]);

  const submit = () => {
    if (!form.today) return;
    const entry: Standup = { id: uid(), date: today, ...form };
    if (todayEntry) {
      setStandups(standups.map((s) => s.date === today ? { ...entry, id: s.id } : s));
    } else {
      setStandups([entry, ...standups]);
    }
  };

  useEffect(() => {
    if (todayEntry) setForm({ yesterday: todayEntry.yesterday, today: todayEntry.today, blockers: todayEntry.blockers, mood: todayEntry.mood });
  }, [todayEntry?.id]);

  const streak = (() => {
    let count = 0;
    let d = new Date();
    while (true) {
      const ds = d.toISOString().split("T")[0];
      if (standups.some((s) => s.date === ds)) { count++; d.setDate(d.getDate() - 1); }
      else break;
    }
    return count;
  })();

  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">☀️ Daily Standup</h1>
          <p className="text-gray-400">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold">{streak}🔥</div>
          <div className="text-xs text-gray-500">day streak</div>
        </div>
      </div>

      {/* Form */}
      <div className="bg-gray-900 rounded-xl p-6 border border-gray-800 mb-8 space-y-4">
        <div>
          <label className="text-sm text-gray-400 block mb-1">Yesterday I...</label>
          <textarea value={form.yesterday} onChange={(e) => setForm({ ...form, yesterday: e.target.value })} placeholder="What did you accomplish?" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-sm min-h-[60px] resize-none" />
        </div>
        <div>
          <label className="text-sm text-gray-400 block mb-1">Today I will...</label>
          <textarea value={form.today} onChange={(e) => setForm({ ...form, today: e.target.value })} placeholder="What are you working on?" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-sm min-h-[60px] resize-none" />
        </div>
        <div>
          <label className="text-sm text-gray-400 block mb-1">Blockers</label>
          <textarea value={form.blockers} onChange={(e) => setForm({ ...form, blockers: e.target.value })} placeholder="Any blockers? (optional)" className="w-full bg-gray-800 rounded-lg px-3 py-2 text-sm min-h-[40px] resize-none" />
        </div>
        <div>
          <label className="text-sm text-gray-400 block mb-1">Mood</label>
          <div className="flex gap-2">
            {(Object.entries(moods) as [Standup["mood"], string][]).map(([key, emoji]) => (
              <button key={key} onClick={() => setForm({ ...form, mood: key })} className={`px-4 py-2 rounded-lg text-lg ${form.mood === key ? "bg-blue-600" : "bg-gray-800"}`}>
                {emoji}
              </button>
            ))}
          </div>
        </div>
        <button onClick={submit} className="bg-blue-600 hover:bg-blue-500 px-6 py-2 rounded-lg text-sm font-medium">
          {todayEntry ? "Update" : "Submit"} Standup
        </button>
      </div>

      {/* History */}
      <h2 className="font-semibold mb-4">History</h2>
      <div className="space-y-3">
        {standups.slice(0, 14).map((s) => (
          <div key={s.id} className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">{new Date(s.date + "T00:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</span>
              <span className="text-lg">{moods[s.mood]}</span>
            </div>
            {s.yesterday && <div className="text-sm mb-1"><span className="text-gray-500">Yesterday:</span> {s.yesterday}</div>}
            <div className="text-sm mb-1"><span className="text-gray-500">Today:</span> {s.today}</div>
            {s.blockers && <div className="text-sm text-red-400"><span className="text-gray-500">Blockers:</span> {s.blockers}</div>}
          </div>
        ))}
      </div>
    </main>
  );
}
