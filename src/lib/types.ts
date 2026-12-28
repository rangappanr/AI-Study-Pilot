export type Difficulty = 'easy' | 'medium' | 'hard';
export type TopicStatus = 'pending' | 'in_progress' | 'completed';
export type TaskStatus = 'pending' | 'done' | 'missed';

export interface Profile {
  id: string;
  full_name: string;
  course: string;
  college: string;
  semester: number;
  daily_target_minutes: number;
  preferred_timings: string[];
  break_preference: string;
  onboarding_completed: boolean;
}

export interface Subject {
  id: string;
  user_id: string;
  name: string;
  color: string;
  difficulty: Difficulty;
  created_at?: string;
}

export interface Topic {
  id: string;
  user_id: string;
  subject_id: string;
  title: string;
  status: TopicStatus;
  estimated_minutes: number;
}

export interface Exam {
  id: string;
  user_id: string;
  subject_id: string | null;
  title: string;
  exam_date: string;
}

export interface StudyPlan {
  id: string;
  user_id: string;
  start_date: string;
  end_date: string;
  strategy: string;
  total_hours: number;
  source: 'ai' | 'smart';
  created_at?: string;
}

export interface PlanTask {
  id: string;
  user_id: string;
  plan_id: string;
  subject_id: string | null;
  topic_id: string | null;
  task_date: string;
  start_time: string;
  end_time: string;
  subject_name: string;
  topic_title: string;
  status: TaskStatus;
}

export interface StudyLog {
  id: string;
  user_id: string;
  log_date: string;
  minutes: number;
}

export interface QuizResult {
  id: string;
  user_id: string;
  subject_id: string | null;
  subject_name: string;
  score: number;
  total: number;
  created_at: string;
}

export const SUBJECT_COLORS = [
  '#0286c4', '#3ac7f0', '#0768a2', '#10B981',
  '#F59E0B', '#EF4444', '#EC4899', '#14B8A6',
];

export const PREFERRED_TIMINGS = [
  'Early morning (5–8 AM)',
  'Morning (8–12 PM)',
  'Afternoon (12–5 PM)',
  'Evening (5–9 PM)',
  'Night (9 PM–12 AM)',
];
