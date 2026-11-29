import Link from 'next/link';
import { pendingRequests } from '@/lib/requests';
import SwapRequests from '@/components/SwapRequests';
import { hiddenFromStaff, weekTitle, formatActionLabel } from '@/lib/weeks';
import { todayLondon } from '@/lib/constants';
import { requireAdmin } from '@/lib/auth';
import { getTeachers, getWeeks } from '@/lib/data';
import { describeRanges } from '@/lib/swaps';
import { db } from '@/lib/db';
import { adminAction } from '@/app/actions';
import { Nav } from '@/components/Nav';
import { ConfirmDelete } from '@/components/ConfirmDelete';
import SubmitButton from '@/components/SubmitButton';

type Details = { week?: number; cells?: { day: string; room: string; slot: string }[]; name?: string | null; request?: number; [k: string]: unknown };

function describe(d: Details, weeks: { id: number; start_date: string }[]): string {
  const parts: string[] = [];
  if (d.week !== undefined) {
    const w = weeks.find(x => x.id === d.week);
    parts.push(w ? `Week of ${new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(w.start_date + 'T00:00:00Z'))}` : `Week ${d.week}`);
  }
  const weekStart = weeks.find(w => w.id === d.week)?.start_date;
  if (Array.isArray(d.cells) && d.cells.length) parts.push(...describeRanges(d.cells, weekStart));
  if ('name' in d) parts.push(d.name ? `→ ${d.name}` : '→ free');
  if (d.request !== undefined) parts.push(`swap request #${d.request}`);
  const fmt = (cells: unknown) => Array.isArray(cells) ? describeRanges(cells, weekStart).join('; ') : '';
  if (d.from) parts.push(`offers ${fmt(d.from)}`);
  if (d.to) parts.push(`for ${fmt(d.to)}`);
  if (d.teacher) parts.push(`with ${String(d.teacher)}`);
  for (const [k, v] of Object.entries(d)) if (!['week', 'cells', 'name', 'request', 'from', 'to', 'teacher'].includes(k)) parts.push(`${k}: ${typeof v === 'object' ? JSON.stringify(v) : String(v)}`);
  return parts.join(' · ');
}

export const dynamic = 'force-dynamic';

export default async function Admin() {
  const session = await requireAdmin();
  const [weeks, teachers, logs, requests] = await Promise.all([
    getWeeks(),
    getTeachers(),
    db()`SELECT id,at,actor,action,details FROM audit_log ORDER BY at DESC LIMIT 300`,
    pendingRequests(),
  ]);
  const today = todayLondon();
  const available = weeks.filter(w => !hiddenFromStaff(w, today));
  const archived = weeks.filter(w => hiddenFromStaff(w, today));

  return (
    <>
      <Nav session={session} />
      <main className="page narrow">
        <p className="eyebrow">MUSIC DEPARTMENT</p>
        <h1>Administration</h1>
        <p className="subtitle">Manage weeks, teachers and recent activity.</p>

        <section className="content-card">
          <h2>Create a week</h2>
          <p>Choose any date in the week; it will be moved back to Monday.</p>
          <form action={adminAction} className="inline-form">
            <input type="hidden" name="operation" value="createWeek" />
            <label>Date<input type="date" name="date" required lang="en-GB" /></label>
            <label>Label <small>(optional)</small><input name="label" /></label>
            <SubmitButton className="primary">Create week</SubmitButton>
          </form>
          <h3>Available weeks</h3>
          {available.length === 0 && <p className="empty-state">No weeks are currently visible to teachers.</p>}
          {available.map(w => (
            <div className="admin-row" key={w.id}>
              <span>{weekTitle(w)} <small>· {w.overrides} changes</small></span>
              <form action={adminAction}>
                <input type="hidden" name="id" value={w.id} />
                <ConfirmDelete week={weekTitle(w)} changes={Number(w.overrides)} />
              </form>
            </div>
          ))}
        </section>

        <section className="content-card" id="archive">
          <h2>Archive</h2>
          {archived.length === 0 && <p className="empty-state">No archived or past weeks yet.</p>}
          {archived.map(w => (
            <div className="admin-row" key={w.id}>
              <span>
                <strong>{weekTitle(w)}</strong><br />
                <small>
                  {w.archived_at
                    ? `Archived by ${w.archived_by || 'Music admin'} on ${new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'Europe/London' }).format(new Date(w.archived_at))}`
                    : `${w.overrides} changes · Past week (hidden from teachers automatically)`}
                </small>
              </span>
              <form action={adminAction} className="archive-actions">
                <Link className="button" href={`/week/${w.start_date}`}>View</Link>
                <input type="hidden" name="id" value={w.id} />
                <SubmitButton title="Show to teachers again" name="operation" value="restoreWeek" pendingLabel="Restoring…">Restore</SubmitButton>
                <ConfirmDelete permanent week={weekTitle(w)} changes={Number(w.overrides)} />
              </form>
            </div>
          ))}
        </section>

        <section className="content-card">
          <h2>Swap requests</h2>
          <p>To swap bookings directly, open a booking in the week grid and choose “Swap with another booking”.</p>
          {requests.length ? <SwapRequests requests={requests} name={session.name} admin /> : <p className="empty-state">No pending swap requests.</p>}
        </section>

        <section className="content-card">
          <h2>Teachers</h2>
          <form action={adminAction} className="inline-form">
            <input type="hidden" name="operation" value="addTeacher" />
            <label>Add a teacher<input name="name" required /></label>
            <SubmitButton className="primary">Add teacher</SubmitButton>
          </form>
          {teachers.length === 0 && <p className="empty-state">No teachers have been added yet.</p>}
          {teachers.map(t => (
            <div className="admin-row" key={t.id}>
              <form action={adminAction} className={`teacher-form${t.active ? '' : ' inactive'}`}>
                <input type="hidden" name="id" value={t.id} />
                <input type="hidden" name="old" value={t.name} />
                <input name="name" defaultValue={t.name} aria-label={`Name for ${t.name}`} required />
                <span className={`pill ${t.active ? 'pill-active' : 'pill-inactive'}`}>{t.active ? 'Active' : 'Inactive'}</span>
                <SubmitButton name="operation" value="rename">Rename</SubmitButton>
                {t.active && <SubmitButton name="operation" value="deactivate">Deactivate</SubmitButton>}
              </form>
            </div>
          ))}
        </section>

        <section className="content-card">
          <h2>Recent activity</h2>
          <p className="audit-meta">Showing the {logs.length} most recent events{logs.length === 300 ? ' (capped at 300)' : ''}.</p>
          <div className="table-scroll">
            <table className="audit">
              <thead>
                <tr><th>When</th><th>Who</th><th>What</th><th>Details</th></tr>
              </thead>
              <tbody>
                {logs.map(l => (
                  <tr key={l.id}>
                    <td>{new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', dateStyle: 'medium', timeStyle: 'short' }).format(new Date(l.at as string | number | Date))}</td>
                    <td>{l.actor as string}</td>
                    <td><span className="action-pill">{formatActionLabel(String(l.action))}</span></td>
                    <td>{describe(l.details as Details, weeks)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </>
  );
}
