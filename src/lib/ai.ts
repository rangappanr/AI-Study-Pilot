import { supabase } from './supabase';

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: string;
}

async function callGemini(prompt: string): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token ?? null;
  if (!token) {
    throw new Error('Please log in to use AI features.');
  }
  const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/gemini-proxy`;
  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({ prompt }),
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`AI request failed (${response.status}): ${body.slice(0, 200)}`);
  }
  const payload = await response.json();
  if (typeof payload.text !== 'string') {
    throw new Error('Unexpected AI response shape');
  }
  return payload.text;
}

export async function generatePlanRationale(prompt: string): Promise<string> {
  return callGemini(prompt);
}

export async function generateQuiz(subjectName: string, topics: string[]): Promise<QuizQuestion[]> {
  const prompt = `Generate a 5-question multiple-choice quiz for a student revising the subject "${subjectName}".
Cover these syllabus topics: ${topics.join(', ')}.
Return ONLY valid JSON, no markdown, in this exact shape:
[{"question":"...","options":["A","B","C","D"],"answer":"A"}]
The "answer" field must be the exact text of the correct option.`;

  const text = await callGemini(prompt);
  const cleaned = text.replace(/```json|```/g, '').trim();
  const parsed = JSON.parse(cleaned) as QuizQuestion[];
  if (!Array.isArray(parsed) || parsed.length === 0) throw new Error('No questions generated');
  return parsed.slice(0, 5);
}

export async function generateTopicBreakdown(subjectName: string, syllabusText: string): Promise<string[]> {
  const prompt = `Break the following ${subjectName} syllabus into concise study topics (one line each, max 12 topics).
Return ONLY a JSON array of strings, no markdown.
Syllabus: ${syllabusText}`;
  const text = await callGemini(prompt);
  const cleaned = text.replace(/```json|```/g, '').trim();
  const parsed = JSON.parse(cleaned) as string[];
  if (!Array.isArray(parsed) || parsed.length === 0) throw new Error('No topics generated');
  return parsed.slice(0, 12).map((t) => String(t));
}

export interface Flashcard {
  front: string;
  back: string;
}

export async function generateFlashcards(subjectName: string, topics: string[]): Promise<Flashcard[]> {
  const prompt = `Create 8 study flashcards for a student revising "${subjectName}".
Cover these syllabus topics: ${topics.join(', ')}.
Each card: "front" is a concise question or term, "back" is a clear 1-3 sentence answer.
Return ONLY valid JSON, no markdown, in this exact shape:
[{"front":"...","back":"..."}]`;

  const text = await callGemini(prompt);
  const cleaned = text.replace(/```json|```/g, '').trim();
  const parsed = JSON.parse(cleaned) as Flashcard[];
  if (!Array.isArray(parsed) || parsed.length === 0) throw new Error('No cards generated');
  return parsed
    .filter((c) => c && typeof c.front === 'string' && typeof c.back === 'string' && c.front.trim() && c.back.trim())
    .slice(0, 10);
}

export const geminiConfigured = () => true;
