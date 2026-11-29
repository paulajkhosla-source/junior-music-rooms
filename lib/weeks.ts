import { addCivilDays } from './dates';
import { dateLabel } from './constants';
export type VisibilityWeek = { start_date:string; archived_at?:string|null; restored_at?:string|null };
export function hiddenFromStaff(week:VisibilityWeek, today:string):boolean {
  return !!week.archived_at || (!week.restored_at && addCivilDays(week.start_date, 6) < today);
}

export function distinctLabel(week:{start_date:string; label?:string|null}):string|null {
  const defaultTitle=`Week beginning ${dateLabel(week.start_date)}`;
  const label=week.label?.trim();
  return !label || label.toLocaleLowerCase('en-GB').includes(defaultTitle.toLocaleLowerCase('en-GB')) ? null : label;
}

export function weekTitle(week:{start_date:string; label?:string|null}):string {
  const label=distinctLabel(week);
  return label ? `${label} · ${dateLabel(week.start_date,false)}` : `Week beginning ${dateLabel(week.start_date)}`;
}

export function weekTitleShort(week:{start_date:string; label?:string|null}):string {
  const start = week.start_date;
  const end = addCivilDays(start, 4);
  const part = (iso:string, opts:Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',...opts}).format(new Date(iso+'T12:00:00Z'));
  const day = (iso:string) => part(iso,{day:'numeric'});
  const month = (iso:string) => part(iso,{month:'short'});
  const year = (iso:string) => part(iso,{year:'numeric'});
  const sameMonth = start.slice(0,7)===end.slice(0,7);
  const sameYear = start.slice(0,4)===end.slice(0,4);
  const range = sameMonth
    ? `${day(start)}–${day(end)} ${month(end)} ${year(end)}`
    : sameYear
      ? `${day(start)} ${month(start)}–${day(end)} ${month(end)} ${year(end)}`
      : `${day(start)} ${month(start)} ${year(start)}–${day(end)} ${month(end)} ${year(end)}`;
  const label = distinctLabel(week);
  return label ? `${label} · ${range}` : range;
}

export function formatActionLabel(action:string):string {
  const known:Record<string,string> = {
    seed:'Seed', createWeek:'Create week', archiveWeek:'Archive week', restoreWeek:'Restore week',
    deleteWeek:'Delete week', addTeacher:'Add teacher', rename:'Rename', deactivate:'Deactivate',
    claim:'Claim', release:'Release', reset:'Reset', admin:'Admin edit',
    'accept swap':'Accept swap', 'decline swap':'Decline swap', 'cancel swap':'Cancel swap',
    'expire swap':'Expire swap', propose:'Propose swap',
  };
  if (known[action]) return known[action];
  return action.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./, c=>c.toUpperCase());
}
