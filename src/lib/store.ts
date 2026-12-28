import { create } from 'zustand';
import type { Difficulty, Subject, Topic, Exam, PlanTask, StudyLog, QuizResult } from './types';
import { SUBJECT_COLORS } from './types';
import type { Flashcard } from './ai';
import { supabase } from './supabase';
export interface NewSubjectInput {
  name: string;
  difficulty: Difficulty;
  topics: string[];
  exams: { title: string; exam_date: string }[];
}

interface DataState {
  subjects: Subject[];
  topics: Topic[];
  exams: Exam[];
  tasks: PlanTask[];
  logs: StudyLog[];
  quizzes: QuizResult[];
  flashcards: (Flashcard & { id: string; subject_id: string | null; subject_name: string })[];
  loading: boolean;
  loaded: boolean;
  loadAll: () => Promise<void>;
  reset: () => void;
  addSubject: (input: NewSubjectInput) => Promise<void>;
  updateSubject: (id: string, patch: Partial<Subject>) => Promise<void>;
  deleteSubject: (id: string) => Promise<void>;
  addTopic: (subjectId: string, title: string) => Promise<void>;
  setTopicStatus: (topicId: string, status: Topic['status']) => Promise<void>;
  deleteTopic: (topicId: string) => Promise<void>;
  addExam: (title: string, examDate: string, subjectId: string | null) => Promise<void>;
  updateExam: (examId: string, patch: { title?: string; exam_date?: string; subject_id?: string | null }) => Promise<void>;
  deleteExam: (examId: string) => Promise<void>;
  addPlanWithTasks: (plan: { startDate: string; endDate: string; strategy: string; totalHours: number; source: 'ai' | 'smart' }, tasks: Omit<PlanTask, 'id' | 'user_id' | 'plan_id' | 'status'>[]) => Promise<string>;
  clearPlans: () => Promise<void>;
  setTaskStatus: (taskId: string, status: PlanTask['status']) => Promise<void>;
  logStudyMinutes: (date: string, minutes: number) => Promise<void>;
  addQuizResult: (subjectId: string | null, subjectName: string, score: number, total: number) => Promise<void>;
  addFlashcards: (subjectId: string | null, subjectName: string, cards: Flashcard[]) => Promise<void>;
  deleteFlashcardsForSubject: (subjectId: string) => Promise<void>;
}

export const useData = create<DataState>((set, get) => ({
  subjects: [],
  topics: [],
  exams: [],
  tasks: [],
  logs: [],
  quizzes: [],
  flashcards: [],
  loading: false,
  loaded: false,

  loadAll: async () => {
    set({ loading: true });
    const [subjects, topics, exams, tasks, logs, quizzes, flashcards] = await Promise.all([
      supabase.from('subjects').select('*').order('created_at'),
      supabase.from('topics').select('*').order('created_at'),
      supabase.from('exams').select('*').order('exam_date'),
      supabase.from('plan_tasks').select('*').order('task_date').order('start_time'),
      supabase.from('study_logs').select('*').order('log_date', { ascending: false }).limit(90),
      supabase.from('quiz_results').select('*').order('created_at', { ascending: false }).limit(50),
      supabase.from('flashcards').select('*').order('created_at', { ascending: false }).limit(200),
    ]);
    set({
      subjects: (subjects.data ?? []) as Subject[],
      topics: (topics.data ?? []) as Topic[],
      exams: (exams.data ?? []) as Exam[],
      tasks: (tasks.data ?? []) as PlanTask[],
      logs: (logs.data ?? []) as StudyLog[],
      quizzes: (quizzes.data ?? []) as QuizResult[],
      flashcards: (flashcards.data ?? []) as (Flashcard & { id: string; subject_id: string | null; subject_name: string })[],
      loading: false,
      loaded: true,
    });
  },

  reset: () => set({ subjects: [], topics: [], exams: [], tasks: [], logs: [], quizzes: [], flashcards: [], loaded: false }),

  addSubject: async (input) => {
    const color = SUBJECT_COLORS[get().subjects.length % SUBJECT_COLORS.length];
    const { data: subject, error } = await supabase
      .from('subjects')
      .insert({ name: input.name, difficulty: input.difficulty, color })
      .select()
      .single();
    if (error) throw error;
    if (input.topics.length > 0) {
      const rows = input.topics.map((t) => ({ subject_id: subject.id, title: t }));
      const { error: terr } = await supabase.from('topics').insert(rows);
      if (terr) throw terr;
    }
    for (const ex of input.exams) {
      const { error: eerr } = await supabase
        .from('exams')
        .insert({ title: ex.title, exam_date: ex.exam_date, subject_id: subject.id });
      if (eerr) throw eerr;
    }
    await get().loadAll();
  },

  updateSubject: async (id, patch) => {
    const { error } = await supabase.from('subjects').update(patch).eq('id', id);
    if (error) throw error;
    set((s) => ({ subjects: s.subjects.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  },

  deleteSubject: async (id) => {
    const { error } = await supabase.from('subjects').delete().eq('id', id);
    if (error) throw error;
    set((s) => ({
      subjects: s.subjects.filter((x) => x.id !== id),
      topics: s.topics.filter((t) => t.subject_id !== id),
      exams: s.exams.filter((e) => e.subject_id !== id),
    }));
  },

  addTopic: async (subjectId, title) => {
    const { data, error } = await supabase
      .from('topics')
      .insert({ subject_id: subjectId, title })
      .select()
      .single();
    if (error) throw error;
    set((s) => ({ topics: [...s.topics, data as Topic] }));
  },

  setTopicStatus: async (topicId, status) => {
    const { error } = await supabase.from('topics').update({ status }).eq('id', topicId);
    if (error) throw error;
    set((s) => ({ topics: s.topics.map((t) => (t.id === topicId ? { ...t, status } : t)) }));
  },

  deleteTopic: async (topicId) => {
    const { error } = await supabase.from('topics').delete().eq('id', topicId);
    if (error) throw error;
    set((s) => ({ topics: s.topics.filter((t) => t.id !== topicId) }));
  },

  addExam: async (title, examDate, subjectId) => {
    const { data, error } = await supabase
      .from('exams')
      .insert({ title, exam_date: examDate, subject_id: subjectId })
      .select()
      .single();
    if (error) throw error;
    set((s) => ({ exams: [...s.exams, data as Exam] }));
  },

  updateExam: async (examId, patch) => {
    const { error } = await supabase.from('exams').update(patch).eq('id', examId);
    if (error) throw error;
    set((s) => ({
      exams: s.exams
        .map((e) => (e.id === examId ? { ...e, ...patch } : e))
        .sort((a, b) => a.exam_date.localeCompare(b.exam_date)),
    }));
  },

  deleteExam: async (examId) => {
    const { error } = await supabase.from('exams').delete().eq('id', examId);
    if (error) throw error;
    set((s) => ({ exams: s.exams.filter((e) => e.id !== examId) }));
  },

  addPlanWithTasks: async (plan, tasks) => {
    const { data: created, error } = await supabase
      .from('study_plans')
      .insert({
        start_date: plan.startDate,
        end_date: plan.endDate,
        strategy: plan.strategy,
        total_hours: plan.totalHours,
        source: plan.source,
      })
      .select()
      .single();
    if (error) throw error;
    if (tasks.length > 0) {
      const rows = tasks.map((t) => ({ ...t, plan_id: created.id }));
      const { error: terr } = await supabase.from('plan_tasks').insert(rows);
      if (terr) throw terr;
    }
    await get().loadAll();
    return created.id;
  },

  clearPlans: async () => {
    const { error } = await supabase.from('study_plans').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    if (error) throw error;
    set({ tasks: [] });
  },

  setTaskStatus: async (taskId, status) => {
    const { error } = await supabase.from('plan_tasks').update({ status }).eq('id', taskId);
    if (error) throw error;
    set((s) => ({ tasks: s.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)) }));
    if (status === 'done') {
      const task = get().tasks.find((t) => t.id === taskId);
      if (task) {
        const mins = Math.max(5, Math.round((new Date(`2000-01-01T${task.end_time}`).getTime() - new Date(`2000-01-01T${task.start_time}`).getTime()) / 60000));
        await get().logStudyMinutes(task.task_date, mins);
      }
    }
  },

  logStudyMinutes: async (date, minutes) => {
    const existing = get().logs.find((l) => l.log_date === date);
    if (existing) {
      const newMinutes = existing.minutes + minutes;
      const { error } = await supabase.from('study_logs').update({ minutes: newMinutes }).eq('id', existing.id);
      if (error) throw error;
      set((s) => ({ logs: s.logs.map((l) => (l.id === existing.id ? { ...l, minutes: newMinutes } : l)) }));
    } else {
      const { data, error } = await supabase
        .from('study_logs')
        .insert({ log_date: date, minutes })
        .select()
        .single();
      if (error) throw error;
      set((s) => ({ logs: [data as StudyLog, ...s.logs] }));
    }
  },

  addQuizResult: async (subjectId, subjectName, score, total) => {
    const { data, error } = await supabase
      .from('quiz_results')
      .insert({ subject_id: subjectId, subject_name: subjectName, score, total })
      .select()
      .single();
    if (error) throw error;
    set((s) => ({ quizzes: [data as QuizResult, ...s.quizzes] }));
  },

  addFlashcards: async (subjectId, subjectName, cards) => {
    const rows = cards.map((c) => ({ subject_id: subjectId, subject_name: subjectName, front: c.front, back: c.back }));
    const { data, error } = await supabase.from('flashcards').insert(rows).select();
    if (error) throw error;
    set((s) => ({ flashcards: [...(data ?? []), ...s.flashcards] }));
  },

  deleteFlashcardsForSubject: async (subjectId) => {
    const { error } = await supabase.from('flashcards').delete().eq('subject_id', subjectId);
    if (error) throw error;
    set((s) => ({ flashcards: s.flashcards.filter((f) => f.subject_id !== subjectId) }));
  },
}));
