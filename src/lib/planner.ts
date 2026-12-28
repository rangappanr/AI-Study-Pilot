import type { Difficulty, Exam, Profile, Subject, Topic } from './types';
import { addDaysISO, daysBetween } from './date';

export interface GeneratedTask {
  task_date: string;
  start_time: string;
  end_time: string;
  subject_id: string;
  topic_id: string | null;
  subject_name: string;
  topic_title: string;
}

export interface PlanResult {
  tasks: GeneratedTask[];
  totalHours: number;
  days: number;
  unplacedTopics: number;
}

const DIFFICULTY_WEIGHT: Record<Difficulty, number> = { hard: 3, medium: 2, easy: 1 };
const DIFFICULTY_MINUTES: Record<Difficulty, number> = { hard: 90, medium: 60, easy: 45 };

export function generatePlan(
  profile: Profile,
  subjects: Subject[],
  topics: Topic[],
  exams: Exam[],
  horizonDays: number,
  hoursPerDay: number,
  strategy: 'balanced' | 'exam_sprint' | 'difficulty_first'
): PlanResult {
  const today = new Date().toISOString().slice(0, 10);
  const unplaced = topics.filter((t) => t.status !== 'completed');
  if (subjects.length === 0 || unplaced.length === 0) {
    return { tasks: [], totalHours: 0, days: 0, unplacedTopics: 0 };
  }

  // Exam pressure: subjects with an exam in the horizon get boosted priority.
  const examDays = new Map<string, number>();
  for (const ex of exams) {
    const d = daysBetween(today, ex.exam_date);
    if (d >= 0 && d <= horizonDays + 14) {
      examDays.set(ex.subject_id ?? '', d);
    }
  }

  const workload = new Map<string, { subject: Subject; topics: Topic[]; minutes: number }>();
  for (const s of subjects) {
    const sTopics = unplaced.filter((t) => t.subject_id === s.id);
    if (sTopics.length === 0) continue;
    const minutes = sTopics.reduce((acc, t) => acc + Math.max(t.estimated_minutes, 15), 0);
    workload.set(s.id, { subject: s, topics: sTopics, minutes });
  }

  // Round-robin by priority: weight = difficulty + exam proximity, ordered by strategy.
  const priorityOrder = Array.from(workload.values()).sort((a, b) => {
    const wa = scoreFor(a, examDays, strategy);
    const wb = scoreFor(b, examDays, strategy);
    return wb - wa;
  });

  const dailyMinutes = Math.round(hoursPerDay * 60);
  const tasks: GeneratedTask[] = [];
  const topicQueue = new Map<string, Topic[]>();
  for (const entry of priorityOrder) {
    topicQueue.set(entry.subject.id, [...entry.topics]);
  }

  let day = 0;
  let guard = 0;
  while (day < horizonDays && guard < 400) {
    guard += 1;
    const date = addDaysISO(today, day);
    // Find the next subject with remaining topics in priority rotation.
    let remaining = dailyMinutes;
    // Track clock position within the day so blocks don't overlap.
    let clock = dayBlockStart(profile, day);
    const breakPref = profile.break_preference ?? 'short';
    // Order for this day: nearest exam subject first, then by priority.
    const dayOrder = [...priorityOrder].sort((a, b) => {
      const ea = examDays.get(a.subject.id) ?? 999;
      const eb = examDays.get(b.subject.id) ?? 999;
      if (ea !== eb) return ea - eb;
      return scoreFor(b, examDays, strategy) - scoreFor(a, examDays, strategy);
    });

    for (const entry of dayOrder) {
      if (remaining <= 0) break;
      // Stop before blocks would cross midnight (invalid time values).
      if (clock >= 24 * 60 - 30) break;
      const queue = topicQueue.get(entry.subject.id) ?? [];
      if (queue.length === 0) continue;
      const topic = queue[0];
      const cap = Math.min(
        remaining,
        DIFFICULTY_MINUTES[entry.subject.difficulty],
        Math.max(topic.estimated_minutes, 20)
      );
      const startMinutes = clock;
      const startTime = minToTime(startMinutes);
      const endTime = minToTime(startMinutes + cap);
      tasks.push({
        task_date: date,
        start_time: startTime,
        end_time: endTime,
        subject_id: entry.subject.id,
        topic_id: topic.id,
        subject_name: entry.subject.name,
        topic_title: topic.title,
      });
      queue.shift();
      remaining -= cap;
      clock += cap;
      // Respect break preference between blocks.
      if (breakPref === 'short') clock += 5;
      else if (breakPref === 'long') clock += 15;
    }

    if (Array.from(topicQueue.values()).every((q) => q.length === 0)) break;
    day += 1;
  }

  const totalMinutes = tasks.reduce((acc, t) => acc + minutesBetweenTimes(t.start_time, t.end_time), 0);
  return {
    tasks,
    totalHours: Math.round((totalMinutes / 60) * 10) / 10,
    days: Math.min(day, horizonDays),
    unplacedTopics: Array.from(topicQueue.values()).reduce((acc, q) => acc + q.length, 0),
  };
}

function scoreFor(
  entry: { subject: Subject; minutes: number },
  examDays: Map<string, number>,
  strategy: 'balanced' | 'exam_sprint' | 'difficulty_first'
): number {
  const diff = DIFFICULTY_WEIGHT[entry.subject.difficulty];
  const examD = examDays.get(entry.subject.id);
  const examScore = examD !== undefined ? Math.max(0, 20 - examD) : 0;
  if (strategy === 'exam_sprint') return examScore * 10 + diff + entry.minutes / 500;
  if (strategy === 'difficulty_first') return diff * 10 + examScore + entry.minutes / 500;
  return diff * 3 + examScore * 2 + entry.minutes / 300;
}

function dayBlockStart(profile: Profile, day: number): number {
  const timings = profile.preferred_timings;
  const has = (s: string) => timings.some((t) => t.startsWith(s));
  if (has('Early morning')) return 6 * 60;
  if (has('Morning')) return 9 * 60;
  if (has('Afternoon')) return 14 * 60;
  if (has('Evening')) return 18 * 60;
  return 19 * 60;
}

function minToTime(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function minutesBetweenTimes(a: string, b: string): number {
  return Math.round(
    (new Date(`2000-01-01T${b}`).getTime() - new Date(`2000-01-01T${a}`).getTime()) / 60000
  );
}
