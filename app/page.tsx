"use client";

import { useEffect, useMemo, useState } from "react";

export default function Home() {
  const now = new Date();
  const weekLabel = now.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const defaultTasks = useMemo(
    () => [
      "Tahajjud",
      "5 minutes of Quran",
      "Exercise",
      "Duha prayer",
      "Family time",
      "Give charity",
      "Learn a new dua",
      "Morning Adhkar",
      "Evening dhikr",
    ],
    []
  );

  const [tasks, setTasks] = useState<string[]>(defaultTasks);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [draftTasks, setDraftTasks] = useState<string[]>(defaultTasks);
  const [intention, setIntention] = useState("");

  // for bingo lines - 3 in a row/column/diagonal
  const [linesCompleted, setLinesCompleted] = useState<number>(0);
  const [toast, setToast] = useState<string | null>(null);
  const [achievedLines, setAchievedLines] = useState<Set<number>>(() => new Set());

  const [completed, setCompleted] = useState<boolean[]>(
    Array(9).fill(false)
  );
  
  // load saved tasks on first render
  useEffect(() => {
    const savedTasks = localStorage.getItem("barakah-tasks");
    if (savedTasks) {
      try {
        const parsed = JSON.parse(savedTasks);
        if (Array.isArray(parsed) && parsed.length === 9) {
          setTasks(parsed);
          setDraftTasks(parsed);
        }
      } catch {}
    }
  }, []);

  // save tasks whenever they change
  useEffect(() => {
    localStorage.setItem("barakah-tasks", JSON.stringify(tasks));
  }, [tasks]);

  const toggleTask = (index: number) => {
    setCompleted((prev) => {
      const updated = [...prev];
      updated[index] = !updated[index];
      return updated;
    });
  };

  // load saved completion state on first render
  useEffect(() => {
    const saved = localStorage.getItem("barakah-completed");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === 9) {
          setCompleted(parsed);
          setAchievedLines(new Set(getCompletedLines(parsed)));
          setLinesCompleted(getCompletedLines(parsed).length);
        }
      } catch {}
    }
  }, []);

  // save completion state whenever it changes
  useEffect(() => {
    localStorage.setItem("barakah-completed", JSON.stringify(completed));
  }, [completed]);

  const completedCount = completed.filter(Boolean).length;
  const progressPercent = (completedCount / tasks.length) * 100;

  const getCompletedLines = (arr: boolean[]) => {
    const lines = [
      [0, 1, 2], // rows
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6], // columns 
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8], // diagonals
      [2, 4, 6],
    ];

    const completedLinesIds: number[] = [];
    lines.forEach((line, idx) => {
      if (line.every((i) => arr[i])) completedLinesIds.push(idx);
    });
    return completedLinesIds;
  };

  useEffect(() => {
    const completedLinesIds = getCompletedLines(completed);
    // find NEW lines not previously achieved
    const newOnes = completedLinesIds.filter((id) => !achievedLines.has(id));

      if (newOnes.length > 0) {
        // update set
        setAchievedLines((prev) => {
          const next = new Set(prev);
          newOnes.forEach((id) => next.add(id));
          return next;
        });

        // show toast
        setToast("Bingo ✨ May it be accepted.");
      }
  }, [completed, achievedLines]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  // load intention on first render
    useEffect(() => {
      const saved = localStorage.getItem("barakah-intention");
      if (saved) setIntention(saved);
    }, []);

    // save intention whenever it changes
    useEffect(() => {
      localStorage.setItem("barakah-intention", intention);
    }, [intention]);

  return (
    <main className="min-h-screen bg-[#F4F3F1] text-[#2D2D2D]">
      <div className="mx-auto w-full max-w-[520px] px-6 py-12">
        {/* header */}
        <div className="text-center">
          <div className="mx-auto mb-6 h-1.5 w-16 rounded-full bg-[#3171C6]/60" />
          <h1 className="text-6xl leading-[0.92] tracking-[-0.02em] ![font-family:var(--font-tnr-condensed)]">
            Barakah<br />Bingo
          </h1>
          <p className="mt-3 text-sm text-[#2D2D2D]/70">
            Week of {weekLabel}
          </p>

          {/* progress + intention */}
          <div className="mt-6 flex items-center justify-between gap-4">
            <div className="h-2 w-64 overflow-hidden rounded-full bg-[#2D2D2D]/10">
              <div
                className="h-full rounded-full bg-[#3171C6] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="text-right">
              <div className="text-sm text-[#2D2D2D]/70">
                {completedCount} of {tasks.length} completed
              </div>

              <div className="mt-1 text-xs text-[#2D2D2D]/55">
                Intention:{" "}
                <input
                  value={intention}
                  onChange={(e) => setIntention(e.target.value)}
                  placeholder="focus…"
                  className="ml-1 w-32 border-b border-[#2D2D2D]/20 bg-transparent text-right text-xs text-[#2D2D2D]/80 placeholder:text-[#2D2D2D]/40 focus:outline-none focus:border-[#3171C6]/60"
                />
              </div>
            </div>
          </div>

          {/* microcopy */}
          <div
            className={`mt-2 text-xs transition-all duration-300 ${
              completedCount === 9
                ? "text-[#3171C6] font-medium"
                : "text-[#2D2D2D]/55"
            }`}
          >
            {completedCount === 9
              ? "Board completed ✨"
              : "Small steps. Multiplied."}
          </div>
        </div>

        {/* grid */}
        <div className="mt-10 grid grid-cols-3 gap-5">
          {tasks.map((label, i) => (
            <button
              key={label}
              onClick={() => toggleTask(i)}
              className={`relative group aspect-square rounded-3xl ring-1 transition-all duration-300 active:scale-[0.98]
                ${
                  completed[i]
                    ? "bg-[#3171C6]/10 ring-[#3171C6] text-[#3171C6] shadow-[0_0_30px_rgb(49_113_198_/_0.20)]"
                    : "bg-[#FAFAF8] ring-[#2D2D2D]/10 text-[#2D2D2D] shadow-[0_10px_30px_rgb(45_45_45_/_0.08)]"
                }`}
            >
              {/* Checkmark */}
              {completed[i] && (
                <div className="absolute top-3 right-3 flex items-center justify-center h-6 w-6 rounded-full bg-[#3171C6] text-white text-xs shadow-md animate-check">
                  ✨
                </div>
              )}

              <div className="flex h-full flex-col items-center justify-center px-3 text-center">
                <div className="text-lg font-semibold leading-snug tracking-[-0.01em]">{label}</div>
                <div className="mt-3 text-sm opacity-50 font-medium">{i + 1}</div>
              </div>
            </button>
          ))}
        </div>

        {/* buttons */}
        <div className="mt-10 space-y-4">
          <button
            onClick={() => {
              setDraftTasks(tasks);
              setIsEditOpen(true);
            }}
            className="w-full rounded-2xl bg-white py-4 text-base font-medium shadow-[0_12px_30px_rgba(45,45,45,0.10)] ring-1 ring-[#2D2D2D]/10 transition active:scale-[0.99]"
          >
            ✏️ Edit Tasks
          </button>

          <button
            onClick={() => {
              setCompleted(Array(9).fill(false));
              setAchievedLines(new Set());
              setToast(null);
              localStorage.removeItem("barakah-completed");
              setIntention("");
              localStorage.removeItem("barakah-intention");
            }}
            className="w-full rounded-2xl bg-[#3171C6] py-4 text-base font-semibold text-white shadow-[0_18px_40px_rgba(49,113,198,0.25)] transition active:scale-[0.99]"
          >
            New Week →
          </button>
        </div>
      </div>

      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          {/* backdrop */}
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => setIsEditOpen(false)}
          />

          {/* modal */}
          <div className="relative w-full max-w-lg rounded-3xl bg-[#F4F3F1] p-6 shadow-[0_30px_80px_rgba(0,0,0,0.25)] ring-1 ring-[#2D2D2D]/10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl">Edit your board</h2>
                <p className="mt-1 text-sm text-[#2D2D2D]/70">
                  Keep it realistic. Small steps, multiplied.
                </p>
              </div>
              <button
                onClick={() => setIsEditOpen(false)}
                className="rounded-full px-3 py-1 text-sm text-[#2D2D2D]/70 hover:bg-black/5"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3">
              {draftTasks.map((t, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className="w-6 text-sm text-[#2D2D2D]/50">{idx + 1}</div>
                  <input
                    value={t}
                    onChange={(e) => {
                      const next = [...draftTasks];
                      next[idx] = e.target.value;
                      setDraftTasks(next);
                    }}
                    className="w-full rounded-xl bg-white px-4 py-3 text-sm ring-1 ring-[#2D2D2D]/10 focus:outline-none focus:ring-2 focus:ring-[#3171C6]"
                    placeholder={`Task ${idx + 1}`}
                  />
                </div>
              ))}
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setIsEditOpen(false)}
                className="w-full rounded-2xl bg-white py-3 text-sm font-medium ring-1 ring-[#2D2D2D]/10 hover:bg-black/5"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const cleaned = draftTasks.map((x) => x.trim() || "—");
                  setTasks(cleaned);

                  // reset progress when board changes
                  setCompleted(Array(9).fill(false));
                  setAchievedLines(new Set());
                  setLinesCompleted(0);
                  setToast(null);
                  localStorage.removeItem("barakah-completed");

                  setIsEditOpen(false);
                }}
                className="w-full rounded-2xl bg-[#3171C6] py-3 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(49,113,198,0.25)] hover:brightness-95"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    
    {toast && (
      <div className="fixed left-1/2 top-6 z-50 -translate-x-1/2">
        <div className="rounded-full bg-white px-4 py-2 text-sm shadow-[0_18px_50px_rgba(0,0,0,0.18)] ring-1 ring-[#2D2D2D]/10">
          {toast}
        </div>
      </div>
    )}

    </main>
  );
}