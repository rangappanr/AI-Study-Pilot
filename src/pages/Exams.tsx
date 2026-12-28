import { useState } from 'react';
import { Plus, Trash2, Loader2, Pencil, Check, X, Download } from 'lucide-react';
import { useData } from '@/lib/store';
import { todayISO, formatShort } from '@/lib/date';
import { downloadIcs, downloadPdf } from '@/lib/export';

export default function Exams() {
  const { subjects, exams, addExam, updateExam, deleteExam, loading } = useData();
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editSubjectId, setEditSubjectId] = useState('');
  const today = todayISO();

  if (loading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-ice-600" /></div>;

  const handleAdd = async () => {
    if (!title.trim() || !date) return;
    await addExam(title.trim(), date, subjectId || null);
    setTitle('');
    setDate('');
    setSubjectId('');
  };

  const startEdit = (id: string, currentTitle: string, currentDate: string, currentSubjectId: string | null) => {
    setEditingId(id);
    setEditTitle(currentTitle);
    setEditDate(currentDate);
    setEditSubjectId(currentSubjectId ?? '');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
    setEditDate('');
    setEditSubjectId('');
  };

  const saveEdit = async () => {
    if (!editingId || !editTitle.trim() || !editDate) return;
    await updateExam(editingId, {
      title: editTitle.trim(),
      exam_date: editDate,
      subject_id: editSubjectId || null,
    });
    cancelEdit();
  };

  const upcoming = exams.filter((e) => e.exam_date >= today).sort((a, b) => a.exam_date.localeCompare(b.exam_date));

  const exportIcs = () => {
    downloadIcs(
      'studypilot-exams.ics',
      'StudyPilot Exam Schedule',
      upcoming.map((e) => ({
        uid: e.id,
        date: e.exam_date,
        allDay: true,
        title: e.title,
        description: subjects.find((s) => s.id === e.subject_id)?.name ?? 'General',
      }))
    );
  };

  const exportPdf = () => {
    downloadPdf('studypilot-exams', 'Exam Schedule', [
      {
        heading: 'Upcoming Exams',
        rows: upcoming.map((e) => ({
          cols: [
            e.title,
            subjects.find((s) => s.id === e.subject_id)?.name ?? 'General',
            formatShort(e.exam_date),
          ],
        })),
      },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Exams</h1>
        {upcoming.length > 0 && (
          <div className="flex gap-2">
            <button onClick={exportIcs} className="btn-secondary !py-2"><Download className="h-4 w-4" /> Calendar (.ics)</button>
            <button onClick={exportPdf} className="btn-secondary !py-2"><Download className="h-4 w-4" /> PDF</button>
          </div>
        )}
      </div>

      <div className="card grid gap-3 p-5 sm:grid-cols-4">
        <input className="input sm:col-span-2" placeholder="Exam title (e.g. ML Midterm)" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input className="input" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
        <div className="flex gap-2">
          <select className="input" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            <option value="">No subject</option>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <button onClick={handleAdd} className="btn-primary shrink-0 !px-3" aria-label="Add exam"><Plus className="h-4 w-4" /></button>
        </div>
      </div>

      {upcoming.length === 0 && <p className="text-sm text-slate-500 dark:text-slate-400">No upcoming exams. Add one above.</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {upcoming.map((e) => {
          const days = Math.round((new Date(e.exam_date + 'T00:00:00').getTime() - new Date(today + 'T00:00:00').getTime()) / 86400000);
          const subj = subjects.find((s) => s.id === e.subject_id);
          const editing = editingId === e.id;

          if (editing) {
            return (
              <div key={e.id} className="card border-ice-300 p-5 ring-2 ring-ice-500/20 dark:border-ice-500/40">
                <input className="input !py-2 text-sm" value={editTitle} onChange={(ev) => setEditTitle(ev.target.value)} placeholder="Exam title" />
                <input className="input mt-2 !py-2 text-sm" type="date" min={today} value={editDate} onChange={(ev) => setEditDate(ev.target.value)} />
                <select className="input mt-2 !py-2 text-sm" value={editSubjectId} onChange={(ev) => setEditSubjectId(ev.target.value)}>
                  <option value="">No subject</option>
                  {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <div className="mt-3 flex justify-end gap-2">
                  <button onClick={cancelEdit} className="btn-secondary !px-3 !py-2" aria-label="Cancel editing"><X className="h-4 w-4" /></button>
                  <button onClick={saveEdit} disabled={!editTitle.trim() || !editDate} className="btn-primary !px-3 !py-2" aria-label="Save exam"><Check className="h-4 w-4" /></button>
                </div>
              </div>
            );
          }

          return (
            <div key={e.id} className="card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display font-semibold text-slate-900 dark:text-white">{e.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{subj ? subj.name : 'General'}</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => startEdit(e.id, e.title, e.exam_date, e.subject_id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-ice-50 hover:text-ice-600 dark:hover:bg-ice-500/10" aria-label={`Edit ${e.title}`}>
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button onClick={() => deleteExam(e.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10" aria-label="Delete exam">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm text-slate-600 dark:text-slate-300">{formatShort(e.exam_date)}</span>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${days <= 7 ? 'bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400' : 'bg-ice-100 text-ice-700 dark:bg-ice-500/15 dark:text-ice-300'}`}>
                  {days === 0 ? 'Today' : `${days} days`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
