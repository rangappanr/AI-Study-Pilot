import { useState } from 'react';
import { Loader2, Sparkles, Layers, Trash2, ChevronLeft, ChevronRight, RotateCcw, Eye, EyeOff } from 'lucide-react';
import { useData } from '@/lib/store';
import { generateFlashcards, type Flashcard } from '@/lib/ai';

export default function Flashcards() {
  const { subjects, topics, flashcards, addFlashcards, deleteFlashcardsForSubject, loading } = useData();
  const [subjectId, setSubjectId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [studying, setStudying] = useState(false);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [hideBacks, setHideBacks] = useState(false);

  const subject = subjects.find((s) => s.id === subjectId);
  const sTopics = topics.filter((t) => t.subject_id === subjectId);
  const deck = flashcards.filter((f) => f.subject_id === subjectId);

  const generate = async () => {
    if (!subject || sTopics.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const cards = await generateFlashcards(subject.name, sTopics.map((t) => t.title));
      await deleteFlashcardsForSubject(subject.id);
      await addFlashcards(subject.id, subject.name, cards);
      setStudying(true);
      setIndex(0);
      setFlipped(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Flashcard generation failed. Please try again in a minute.');
    }
    setBusy(false);
  };

  const studyDeck: (Flashcard & { id: string })[] = studying
    ? deck
    : deck.length > 0
      ? deck
      : [];

  const current = studyDeck[index];

  const next = () => { setFlipped(false); setIndex((i) => (i + 1) % studyDeck.length); };
  const prev = () => { setFlipped(false); setIndex((i) => (i - 1 + studyDeck.length) % studyDeck.length); };

  if (loading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-ice-600" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Flashcards</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          AI-generated study cards from your subjects. Flip, review, and memorize.
        </p>
      </div>

      <div className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="label" htmlFor="fc-subject">Subject</label>
          <select id="fc-subject" className="input" value={subjectId} onChange={(e) => { setSubjectId(e.target.value); setStudying(false); setFlipped(false); setIndex(0); }}>
            <option value="">Choose a subject…</option>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <button onClick={generate} disabled={!subject || sTopics.length === 0 || busy} className="btn-primary">
          <Sparkles className="h-4 w-4" /> {busy ? 'Generating…' : 'Generate cards'}
        </button>
      </div>

      {error && <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">{error}</p>}

      {!subjectId && (
        <div className="card flex flex-col items-center gap-3 p-10 text-center">
          <Layers className="h-10 w-10 text-slate-300 dark:text-navy-700" />
          <p className="text-sm text-slate-500 dark:text-slate-400">Pick a subject to generate or review flashcards.</p>
        </div>
      )}

      {subjectId && studyDeck.length === 0 && !busy && (
        <div className="card flex flex-col items-center gap-3 p-10 text-center">
          <Layers className="h-10 w-10 text-slate-300 dark:text-navy-700" />
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No cards for this subject yet — generate a deck from its topics.
          </p>
        </div>
      )}

      {subjectId && studyDeck.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              {subject?.name} · {studyDeck.length} cards
            </p>
            <button
              onClick={() => setHideBacks((h) => !h)}
              className="flex items-center gap-1.5 text-xs font-semibold text-ice-600 hover:underline dark:text-ice-400"
            >
              {hideBacks ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              {hideBacks ? 'Study mode: answers hidden' : 'Study mode: answers visible'}
            </button>
          </div>

          {/* Flip card */}
          <div className="mx-auto max-w-xl" style={{ perspective: '1200px' }}>
            <button
              onClick={() => setFlipped((f) => !f)}
              className="relative block h-64 w-full text-left"
              style={{ transformStyle: 'preserve-3d', transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)', transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
              aria-label="Flip card"
            >
              <div className="absolute inset-0 flex flex-col justify-between rounded-2xl bg-gradient-to-br from-ice-600 to-ice-500 p-6 shadow-lg" style={{ backfaceVisibility: 'hidden' }}>
                <span className="text-xs font-bold uppercase tracking-wider text-ice-100">Question {index + 1}/{studyDeck.length}</span>
                <p className="text-center font-display text-lg font-semibold leading-snug text-white">{current.front}</p>
                <span className="text-center text-xs text-ice-100">Tap to reveal answer</span>
              </div>
              <div className="absolute inset-0 flex flex-col justify-between rounded-2xl bg-white p-6 shadow-lg ring-1 ring-ice-200 dark:bg-navy-900 dark:ring-navy-700" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                <span className="text-xs font-bold uppercase tracking-wider text-ice-600 dark:text-ice-400">Answer</span>
                <p className="text-center text-base leading-relaxed text-slate-800 dark:text-slate-200">{current.back}</p>
                <span className="text-center text-xs text-slate-400">Tap to see question</span>
              </div>
            </button>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-center gap-3">
            <button onClick={prev} className="btn-secondary !px-4" aria-label="Previous card"><ChevronLeft className="h-4 w-4" /></button>
            <button onClick={() => setFlipped((f) => !f)} className="btn-secondary !px-4" aria-label="Flip card"><RotateCcw className="h-4 w-4" /></button>
            <button onClick={next} className="btn-secondary !px-4" aria-label="Next card"><ChevronRight className="h-4 w-4" /></button>
          </div>

          {/* All cards list */}
          <div className="card p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-slate-900 dark:text-white">All cards</h3>
              <button
                onClick={() => { if (subject) { deleteFlashcardsForSubject(subject.id); setStudying(false); } }}
                className="flex items-center gap-1.5 text-xs font-semibold text-red-500 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete deck
              </button>
            </div>
            <ul className="mt-3 space-y-2">
              {studyDeck.map((c, i) => (
                <li key={c.id} className="rounded-xl bg-slate-50 px-4 py-2.5 text-sm dark:bg-navy-800/60">
                  <span className="font-semibold text-ice-700 dark:text-ice-400">{i + 1}. {c.front}</span>
                  {!hideBacks && <span className="mt-0.5 block text-slate-600 dark:text-slate-400">{c.back}</span>}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
