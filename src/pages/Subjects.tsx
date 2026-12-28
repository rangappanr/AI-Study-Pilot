import { useState } from 'react';
import { Plus, Trash2, CheckCircle2, Circle, Loader2 } from 'lucide-react';
import { useData } from '@/lib/store';
import type { Difficulty } from '@/lib/types';

export default function Subjects() {
  const { subjects, topics, addSubject, deleteSubject, addTopic, setTopicStatus, deleteTopic, loading } = useData();
  const [name, setName] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [topicDrafts, setTopicDrafts] = useState<Record<string, string>>({});

  if (loading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-ice-600" /></div>;

  const handleAdd = async () => {
    if (!name.trim()) return;
    await addSubject({ name: name.trim(), difficulty, topics: [], exams: [] });
    setName('');
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Subjects & Syllabus</h1>

      <div className="card flex flex-col gap-3 p-5 sm:flex-row">
        <input className="input" placeholder="New subject name" value={name} onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()} />
        <select className="input sm:w-40" value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty)}>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
        <button onClick={handleAdd} className="btn-primary shrink-0"><Plus className="h-4 w-4" /> Add subject</button>
      </div>

      {subjects.length === 0 && <p className="text-sm text-slate-500 dark:text-slate-400">No subjects yet — add your first one above.</p>}

      <div className="grid gap-4 md:grid-cols-2">
        {subjects.map((s) => {
          const sTopics = topics.filter((t) => t.subject_id === s.id);
          const done = sTopics.filter((t) => t.status === 'completed').length;
          return (
            <div key={s.id} className="card p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="h-8 w-1.5 rounded-full" style={{ backgroundColor: s.color }} />
                  <div>
                    <h3 className="font-display font-semibold text-slate-900 dark:text-white">{s.name}</h3>
                    <p className="text-xs capitalize text-slate-500 dark:text-slate-400">{s.difficulty} · {done}/{sTopics.length} done</p>
                  </div>
                </div>
                <button onClick={() => deleteSubject(s.id)} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10" aria-label={`Delete ${s.name}`}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 flex gap-2">
                <input className="input !py-2 text-sm" placeholder="Add topic…" value={topicDrafts[s.id] ?? ''}
                  onChange={(e) => setTopicDrafts((d) => ({ ...d, [s.id]: e.target.value }))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (topicDrafts[s.id] ?? '').trim()) {
                      addTopic(s.id, (topicDrafts[s.id] ?? '').trim());
                      setTopicDrafts((d) => ({ ...d, [s.id]: '' }));
                    }
                  }} />
                <button className="btn-secondary !px-3" aria-label="Add topic"
                  onClick={() => {
                    const v = (topicDrafts[s.id] ?? '').trim();
                    if (v) { addTopic(s.id, v); setTopicDrafts((d) => ({ ...d, [s.id]: '' })); }
                  }}>
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <ul className="mt-3 space-y-1.5">
                {sTopics.map((t) => (
                  <li key={t.id} className="group flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-navy-800/60">
                    <button onClick={() => setTopicStatus(t.id, t.status === 'completed' ? 'pending' : 'completed')} aria-label="Toggle topic">
                      {t.status === 'completed'
                        ? <CheckCircle2 className="h-[18px] w-[18px] text-ice-500" />
                        : <Circle className="h-[18px] w-[18px] text-slate-300 dark:text-navy-700" />}
                    </button>
                    <span className={`flex-1 text-sm ${t.status === 'completed' ? 'text-slate-400 line-through dark:text-slate-500' : 'text-slate-700 dark:text-slate-300'}`}>{t.title}</span>
                    <button onClick={() => deleteTopic(t.id)} className="opacity-0 transition group-hover:opacity-100" aria-label="Delete topic">
                      <Trash2 className="h-3.5 w-3.5 text-slate-400 hover:text-red-500" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
