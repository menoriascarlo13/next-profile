import { QUESTION_LIMIT, QUESTION_WINDOW_MS } from '@/configs/assistant';

// Kept in memory, so each server instance counts for itself and a restart forgets everything.
// It slows down one visitor; the spending limit in the Claude Console is what caps the cost.
const visits = new Map<string, number[]>();

/** Counts a question. Returns 0 when it is allowed, or the seconds until the next one is. */
const rateLimit = (visitor: string, now = Date.now()): number => {
  const isRecent = (time: number) => now - time < QUESTION_WINDOW_MS;

  // Forget visitors who have been away for a whole window, so the map can't grow forever
  Array.from(visits.entries()).forEach(([key, times]) => {
    if (!times.some(isRecent)) visits.delete(key);
  });

  const recent = (visits.get(visitor) ?? []).filter(isRecent);
  if (recent.length >= QUESTION_LIMIT) return Math.ceil((recent[0] + QUESTION_WINDOW_MS - now) / 1000);

  visits.set(visitor, [...recent, now]);

  return 0;
};

export default rateLimit;
