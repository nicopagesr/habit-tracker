"use client";

// This whole app runs in the browser (no server, no database).
// We need "use client" because we use React state and localStorage,
// which only exist in the browser, not on the server.

import { useEffect, useState } from "react";

// A habit now stores WHICH DAYS it was completed on (as "YYYY-MM-DD"
// strings), instead of a single true/false flag. This lets us tell
// whether a habit was done "today" specifically, and lets us look back
// across days to build weekly totals and streaks.
type Habit = {
  id: string;
  name: string;
  completedDates: string[];
};

// The key we use to store/read habits in the browser's localStorage.
const STORAGE_KEY = "habit-tracker-habits";

// How many days count as "this week" for the weekly KPI (today + 6 more).
const DAYS_IN_WEEK = 7;

// Turns a Date into a "YYYY-MM-DD" string using the LOCAL calendar day
// (not UTC), so the day only changes at local midnight for the user.
function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Returns the date key for "daysAgo" days before today.
// getDateKey(0) is today, getDateKey(1) is yesterday, etc.
function getDateKey(daysAgo: number = 0): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return formatDateKey(date);
}

export default function Home() {
  // The list of habits. Starts empty; we fill it from localStorage on load.
  const [habits, setHabits] = useState<Habit[]>([]);

  // The text currently typed in the "new habit" input box.
  const [newHabitName, setNewHabitName] = useState("");

  // Tracks whether we've finished loading from localStorage yet.
  // This stops us from accidentally overwriting saved data with an
  // empty list before the real data has been read.
  const [isLoaded, setIsLoaded] = useState(false);

  // Load habits from localStorage once, when the page first renders.
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);

      // Older versions of this app saved a single `completed: boolean`
      // per habit instead of a list of dates. If we find habits saved
      // in that old shape, convert them so existing users don't lose
      // their data: a habit that was marked "completed" becomes
      // completed for today; everything else starts with no history.
      const migrated: Habit[] = parsed.map(
        (h: { id: string; name: string; completedDates?: string[]; completed?: boolean }) => ({
          id: h.id,
          name: h.name,
          completedDates: h.completedDates ?? (h.completed ? [getDateKey()] : []),
        })
      );

      // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing from localStorage (an external system) on mount is the intended use case for this effect
      setHabits(migrated);
    }
    setIsLoaded(true);
  }, []);

  // Whenever the habits list changes, save it back to localStorage.
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
    }
  }, [habits, isLoaded]);

  // Adds a new habit to the list, using the text from the input box.
  function handleAddHabit(event: React.FormEvent) {
    event.preventDefault();

    const trimmedName = newHabitName.trim();
    if (trimmedName === "") {
      return; // Ignore empty habit names.
    }

    const newHabit: Habit = {
      id: crypto.randomUUID(),
      name: trimmedName,
      completedDates: [],
    };

    setHabits([...habits, newHabit]);
    setNewHabitName(""); // Clear the input box after adding.
  }

  // Toggles whether a habit is marked done for TODAY specifically.
  // (Past days already recorded stay untouched.)
  function toggleHabitToday(id: string) {
    const today = getDateKey();

    setHabits(
      habits.map((habit) => {
        if (habit.id !== id) return habit;

        const doneToday = habit.completedDates.includes(today);
        return {
          ...habit,
          completedDates: doneToday
            ? habit.completedDates.filter((date) => date !== today)
            : [...habit.completedDates, today],
        };
      })
    );
  }

  // Removes a habit from the list entirely.
  function deleteHabit(id: string) {
    setHabits(habits.filter((habit) => habit.id !== id));
  }

  // --- KPI calculations ---

  const today = getDateKey();

  const totalHabits = habits.length;

  const completedToday = habits.filter((habit) =>
    habit.completedDates.includes(today)
  ).length;

  const completionPercentage =
    totalHabits === 0 ? 0 : Math.round((completedToday / totalHabits) * 100);

  // Every date key that counts as "this week" (today plus the 6 days before it).
  const thisWeekDateKeys = Array.from({ length: DAYS_IN_WEEK }, (_, i) =>
    getDateKey(i)
  );

  // Total number of completions (across all habits) that happened this week.
  const completedThisWeek = habits.reduce((total, habit) => {
    const completionsThisWeek = habit.completedDates.filter((date) =>
      thisWeekDateKeys.includes(date)
    ).length;
    return total + completionsThisWeek;
  }, 0);

  // True if at least one habit was completed on the given date.
  function hasAnyCompletionOn(dateKey: string): boolean {
    return habits.some((habit) => habit.completedDates.includes(dateKey));
  }

  // Current streak: how many days in a row (counting back from today)
  // had at least one habit completed. If today has no completions yet,
  // we start counting from yesterday instead — that way the streak
  // doesn't reset to 0 the moment a new day begins, only once a full
  // day passes with nothing completed.
  let currentStreak = 0;
  let dayOffset = hasAnyCompletionOn(today) ? 0 : 1;
  while (hasAnyCompletionOn(getDateKey(dayOffset))) {
    currentStreak++;
    dayOffset++;
  }

  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-10 sm:py-14">
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-10">
        <header>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
            Daily Habit Tracker
          </h1>
          <p className="mt-1 text-zinc-500">
            Build better habits, one day at a time.
          </p>
        </header>

        {/* Data & Insights panel: all KPIs in one place */}
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Data &amp; Insights
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <div className="rounded-xl bg-white p-4 text-center shadow-sm ring-1 ring-zinc-100">
              <p className="text-xs font-medium text-zinc-500">Total Habits</p>
              <p className="mt-1 text-2xl font-bold text-zinc-900">
                {totalHabits}
              </p>
            </div>
            <div className="rounded-xl bg-white p-4 text-center shadow-sm ring-1 ring-zinc-100">
              <p className="text-xs font-medium text-zinc-500">
                Completed Today
              </p>
              <p className="mt-1 text-2xl font-bold text-green-600">
                {completedToday}
              </p>
            </div>
            <div className="rounded-xl bg-white p-4 text-center shadow-sm ring-1 ring-zinc-100">
              <p className="text-xs font-medium text-zinc-500">
                Completion %
              </p>
              <p className="mt-1 text-2xl font-bold text-blue-600">
                {completionPercentage}%
              </p>
            </div>
            <div className="rounded-xl bg-white p-4 text-center shadow-sm ring-1 ring-zinc-100">
              <p className="text-xs font-medium text-zinc-500">This Week</p>
              <p className="mt-1 text-2xl font-bold text-purple-600">
                {completedThisWeek}
              </p>
            </div>
            <div className="rounded-xl bg-white p-4 text-center shadow-sm ring-1 ring-zinc-100">
              <p className="text-xs font-medium text-zinc-500">
                Current Streak
              </p>
              <p className="mt-1 text-2xl font-bold text-orange-600">
                {currentStreak}
                <span className="ml-1 text-base">🔥</span>
              </p>
            </div>
          </div>
        </section>

        {/* Form to add a new habit */}
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Add a Habit
          </h2>
          <form onSubmit={handleAddHabit} className="flex gap-2">
            <input
              type="text"
              value={newHabitName}
              onChange={(event) => setNewHabitName(event.target.value)}
              placeholder="e.g. Drink water"
              className="flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-zinc-900 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white shadow-sm transition hover:bg-blue-700 active:bg-blue-800"
            >
              Add Habit
            </button>
          </form>
        </section>

        {/* List of habit cards */}
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Your Habits
          </h2>

          <div className="flex flex-col gap-3">
            {habits.length === 0 && (
              <p className="rounded-xl border border-dashed border-zinc-300 bg-white p-6 text-center text-zinc-500">
                No habits yet. Add one above to get started!
              </p>
            )}

            {habits.map((habit) => {
              const doneToday = habit.completedDates.includes(today);

              return (
                <div
                  key={habit.id}
                  className={`flex items-center justify-between rounded-xl border p-4 shadow-sm transition sm:p-5 ${
                    doneToday
                      ? "border-green-200 bg-green-50"
                      : "border-zinc-200 bg-white"
                  }`}
                >
                  <label className="flex flex-1 cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={doneToday}
                      onChange={() => toggleHabitToday(habit.id)}
                      className="h-5 w-5 accent-green-600"
                    />
                    <span
                      className={`text-base font-medium sm:text-lg ${
                        doneToday
                          ? "text-green-700 line-through"
                          : "text-zinc-900"
                      }`}
                    >
                      {habit.name}
                    </span>
                  </label>

                  <button
                    onClick={() => deleteHabit(habit.id)}
                    className="ml-3 shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50 active:bg-red-100"
                  >
                    Delete
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
