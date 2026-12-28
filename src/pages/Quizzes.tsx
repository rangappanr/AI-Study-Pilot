import { useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import { useData } from '@/lib/store';
import { generateQuiz, type QuizQuestion } from '@/lib/ai';

export default function Quizzes() {
  const { subjects, topics, quizzes, addQuizResult, loading } = useData();
  const [subjectId, setSubjectId] = useState('');
  const [questions, setQuestions] = useState<QuizQuestion[] | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const subject = subjects.find((s) => s.id === subjectId);
  const sTopics = topics.filter((t) => t.subject_id === subjectId).map((t) => t.title);

  const start = async () => {
    if (!subject) return;
    setBusy(true);
    setError(null);
    setSubmitted(false);
    setAnswers({});
    try {
      const qs = await generateQuiz(subject.name, sTopics.slice(0, 15));
      setQuestions(qs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Quiz generation failed. Is the Gemini key configured?');
    }
    setBusy(false);
  };

  const score = questions ? questions.filter((q, i) => answers[i] === q.answer).length : 0;

  const submit = async () => {
    setSubmitted(true);
    if (subject) await addQuizResult(subject.id, subject.name, score, questions?.length ?? 0);
  };

  if (loading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-ice-600" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Practice Quizzes</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">AI-generated multiple-choice quizzes from your own topics.</p>
      </div>

      <div className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="label" htmlFor="quiz-subject">Subject</label>
          <select id="quiz-subject" className="input" value={subjectId} onChange={(e) => { setSubjectId(e.target.value); setQuestions(null); }}>
            <option value="">Choose a subject…</option>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <button onClick={start} disabled={!subject || sTopics.length === 0 || busy} className="btn-primary">
          <Sparkles className="h-4 w-4" /> {busy ? 'Generating…' : 'Generate quiz'}
        </button>
      </div>

      {error && <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">{error}</p>}

      {questions && (
        <div className="space-y-4">
          {questions.map((q, qi) => (
            <div key={qi} className="card p-5">
              <p className="font-medium text-slate-900 dark:text-white">{qi + 1}. {q.question}</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt) => {
                  const chosen = answers[qi] === opt;
                  const correct = submitted && opt === q.answer;
                  const wrong = submitted && chosen && opt !== q.answer;
                  return (
                    <button
                      key={opt}
                      disabled={submitted}
                      onClick={() => setAnswers((a) => ({ ...a, [qi]: opt }))}
                      className={`rounded-xl border px-4 py-2.5 text-left text-sm transition ${
                        correct ? 'border-ice-500 bg-ice-50 text-ice-700 dark:bg-ice-500/10 dark:text-ice-400'
                        : wrong ? 'border-red-400 bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400'
                        : chosen ? 'border-ice-500 bg-ice-50 text-ice-700 dark:bg-ice-500/10 dark:text-ice-300'
                        : 'border-slate-200 text-slate-700 hover:border-ice-300 dark:border-navy-700 dark:text-slate-300'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          {!submitted ? (
            <button onClick={submit} disabled={Object.keys(answers).length < questions.length} className="btn-primary w-full">
              Submit answers ({Object.keys(answers).length}/{questions.length})
            </button>
          ) : (
            <div className="card p-6 text-center">
              <p className="font-display text-3xl font-bold text-slate-900 dark:text-white">{score}/{questions.length}</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Nice work — results saved to your history.</p>
            </div>
          )}
        </div>
      )}

      {quizzes.length > 0 && (
        <div className="card p-5">
          <h3 className="font-display font-semibold text-slate-900 dark:text-white">Recent attempts</h3>
          <ul className="mt-3 space-y-2">
            {quizzes.slice(0, 5).map((q) => (
              <li key={q.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 text-sm dark:bg-navy-800/60">
                <span className="text-slate-700 dark:text-slate-300">{q.subject_name}</span>
                <span className="font-semibold text-ice-600 dark:text-ice-400">{q.score}/{q.total}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
