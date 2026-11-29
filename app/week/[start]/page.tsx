import Link from 'next/link';
import { distinctLabel, hiddenFromStaff, weekTitleShort } from '@/lib/weeks';
import { notFound, redirect } from 'next/navigation';
import { requireSession } from '@/lib/auth';
import { getCells, getTeachers, getWeeks } from '@/lib/data';
import { days, todayLondon } from '@/lib/constants';
import { formatSelectedWeek } from '@/lib/dates';
import { pendingRequests } from '@/lib/requests';
import { Nav } from '@/components/Nav';
import Grid from '@/components/Grid';
import SwapRequests from '@/components/SwapRequests';
import WeekSelect from '@/components/WeekSelect';

export const dynamic = 'force-dynamic';

export default async function WeekPage({ params, searchParams }: { params: Promise<{ start: string }>; searchParams: Promise<{ notice?: string }> }) {
  const session = await requireSession();
  const { start } = await params;
  const allWeeks = await getWeeks();
  const chosen = allWeeks.find(w => w.start_date === start);
  if (!chosen) notFound();
  if (session.role === 'staff' && hiddenFromStaff(chosen, todayLondon())) redirect('/?notice=hidden');
  const { notice } = await searchParams;
  const weeks = allWeeks.filter(w => session.role === 'staff' ? !hiddenFromStaff(w, todayLondon()) : true);
  const index = weeks.findIndex(w => w.start_date === start);
  const week = weeks[index];
  if (!week) notFound();
  const [cells, teachers, requests] = await Promise.all([
    getCells(week.id),
    getTeachers(true),
    session.role === 'staff' ? pendingRequests(session.name) : Promise.resolve([]),
  ]);
  const weekday = new Date(todayLondon() + 'T12:00:00Z').getUTCDay();
  const dated = formatSelectedWeek(start);
  const label = distinctLabel(week);
  const adminNote = (w: typeof week) => session.role === 'admin' ? (w.archived_at ? ' (archived)' : hiddenFromStaff(w, todayLondon()) ? ' (past)' : '') : '';

  return (
    <>
      <Nav session={session} />
      <main className="page">
        {notice === 'hidden' && (
          <div className="status-banner warning notice" role="status">
            That week is no longer on the booking sheet.{' '}
            <Link href={`/week/${start}`} className="notice-dismiss" aria-label="Dismiss notice">×</Link>
          </div>
        )}
        <div className="page-top">
          <div>
            <p className="eyebrow">WEEKLY BOOKING SHEET</p>
            <div className="title-row">
              <h1>{dated.range}</h1>
              {label ? <span className="label-pill">{label}</span> : null}
            </div>
          </div>
        </div>
        <div className="week-bar">
          <div className="week-picker">
            {index > 0
              ? <Link className="arrow" href={`/week/${weeks[index - 1].start_date}`} aria-label="Previous week">←</Link>
              : <span className="arrow disabled" aria-hidden="true">←</span>}
            <form action="/week/select">
              <label className="sr-only" htmlFor="week-select">Choose week</label>
              <WeekSelect
                value={start}
                weeks={weeks.map(w => ({ id: w.id, start_date: w.start_date, title: weekTitleShort(w), note: adminNote(w) }))}
              />
              <noscript><button formAction="/week/select" className="go-button">Go</button></noscript>
            </form>
            {index < weeks.length - 1
              ? <Link className="arrow" href={`/week/${weeks[index + 1].start_date}`} aria-label="Next week">→</Link>
              : <span className="arrow disabled" aria-hidden="true">→</span>}
          </div>
          <div className="legend">
            <span><i className="legend-own"/>Your booking</span>
            <span><i className="legend-free"/>Free</span>
            <span><i className="legend-label"/>Room note or label</span>
            <span><b>•</b> Changed this week</span>
          </div>
          <Link className="button toolbar-print" href={`/week/${start}/print`}>↗ &nbsp;Print</Link>
        </div>
        {week.archived_at
          ? <p className="status-banner warning">Archived – read only. Restore it from <Link className="notice-link" href="/admin#archive">Admin › Archive</Link> to make changes.</p>
          : session.role === 'admin' && hiddenFromStaff(week, todayLondon())
            ? <p className="status-banner warning">Past week – hidden from teachers. You can still correct it, or archive it from <Link className="notice-link" href="/admin#archive">Admin › Archive</Link>.</p>
            : null}
        <SwapRequests requests={requests} name={session.name} />
        <Grid
          readOnly={hiddenFromStaff(week, todayLondon()) && !!week.archived_at}
          cells={cells}
          session={session}
          week={week.id}
          teachers={teachers.map(t => t.name)}
          initialDay={days[weekday - 1] || 'MON'}
          weekStart={start}
          weekLabel={week.label}
        />
      </main>
    </>
  );
}
