'use client';
import { useEffect, useLayoutEffect, useRef, useState, useTransition } from 'react';
import { changeCells, editRota, proposeSwap, adminSwap } from '@/app/actions';
import { bookingBlocks } from '@/lib/swaps';
import WeekContext from '@/components/WeekContext';
import { days, dayNames, rooms, slots, labels, lunchSlot, slotLabel, key, owns, type Cell } from '@/lib/constants';
import { formatSelectedWeek } from '@/lib/dates';
import type { Session } from '@/lib/auth';
import { GENERIC_ERROR, type ActionResult } from '@/lib/action-result';
import { singleFlight } from '@/lib/single-flight';

function compactDay(text: string) {
  return text
    .replace(/Monday/g, 'Mon').replace(/Tuesday/g, 'Tue').replace(/Wednesday/g, 'Wed')
    .replace(/Thursday/g, 'Thu').replace(/Friday/g, 'Fri')
    .replace(/January/g, 'Jan').replace(/February/g, 'Feb').replace(/August/g, 'Aug')
    .replace(/September/g, 'Sep').replace(/October/g, 'Oct').replace(/November/g, 'Nov').replace(/December/g, 'Dec');
}

function rangeLabel(cells: Cell[], dayText: (day: string) => string) {
  const first = cells[0], last = cells[cells.length - 1];
  return `${compactDay(dayText(first.day))} · ${first.room} · ${slotLabel(first.slot).split('–')[0]}–${slotLabel(last.slot).split('–')[1]}`;
}

function OfferPicker({ blocks, count, dayText, initial = 0, onOfferChange }: {
  blocks: Cell[][];
  count: number;
  dayText: (day: string) => string;
  initial?: number;
  onOfferChange?: (cells: Cell[]) => void;
}) {
  const [index, setIndex] = useState(initial);
  const [from, setFrom] = useState(0);
  const [through, setThrough] = useState(Math.min(count, blocks[initial].length) - 1);
  const block = blocks[index];
  useEffect(() => {
    onOfferChange?.(block.slice(from, through + 1));
    // only when the chosen offer range changes, not when parent re-renders
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, from, through]);
  return (
    <fieldset className="fieldset-block">
      <legend>You offer</legend>
      <label>Offer in exchange
        <select value={index} onChange={e => { const n = Number(e.target.value); setIndex(n); setFrom(0); setThrough(Math.min(count, blocks[n].length) - 1); }}>
          {blocks.map((b, i) => <option key={key(b[0].day, b[0].room, b[0].slot)} value={i}>{rangeLabel(b, dayText)}</option>)}
        </select>
      </label>
      <input type="hidden" name="offer" value={JSON.stringify(block.map(({ day, room, slot }) => ({ day, room, slot })))} />
      <div className="offer-times">
        <label>Offer from
          <select name="offerStart" value={from} onChange={e => { const n = Number(e.target.value); setFrom(n); setThrough(Math.max(n, through)); }}>
            {block.map((c, i) => <option key={c.slot} value={i}>{slotLabel(c.slot)}</option>)}
          </select>
        </label>
        <label>Offer through
          <select name="offerEnd" value={through} onChange={e => setThrough(Number(e.target.value))}>
            {block.map((c, i) => i >= from && <option key={c.slot} value={i}>{slotLabel(c.slot)}</option>)}
          </select>
        </label>
      </div>
    </fieldset>
  );
}

export default function Grid({ cells, session, week, teachers, initialDay, weekStart, weekLabel, readOnly = false }: {
  cells: Cell[];
  session: Session;
  week?: number;
  teachers: string[];
  initialDay: string;
  weekStart?: string;
  weekLabel?: string | null;
  readOnly?: boolean;
}) {
  const [day, setDay] = useState(initialDay);
  const [selected, setSelected] = useState<Cell | null>(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [pending, start] = useTransition();
  const [runOnce] = useState(singleFlight);
  const [swap, setSwap] = useState(false);
  const [adminTarget, setAdminTarget] = useState('');
  const [adminTeacher, setAdminTeacher] = useState('');
  const [targetEnd, setTargetEnd] = useState('');
  const [target, setTarget] = useState('');
  const [offerCells, setOfferCells] = useState<Cell[]>([]);
  const [confirmDay, setConfirmDay] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const dated = weekStart ? formatSelectedWeek(weekStart) : null;
  const dayText = (dayCode: string) => dated?.days.find(item => item.day === dayCode)?.heading ?? dayNames[dayCode];
  const map = new Map(cells.map(cell => [key(cell.day, cell.room, cell.slot), cell]));
  const mine = cells.filter(cell => owns(cell.name, session.name) && cell.slot !== lunchSlot);
  const offers = bookingBlocks(cells.filter(cell => cell.name === session.name));
  const adminBlocks = bookingBlocks(cells.filter(c => !!c.name && teachers.includes(c.name) && !labels.includes(c.name) && !c.name.includes('/') && c.name !== selected?.name));
  const adminTeachers = [...new Set(adminBlocks.map(b => b[0].name!))].sort((a, b) => a.localeCompare(b));
  const other = cells.filter(cell => cell.name && !cell.name.includes('/') && cell.name !== session.name && teachers.includes(cell.name) && !labels.includes(cell.name) && cell.slot !== lunchSlot);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const sticky = stickyRef.current;
    if (!root || !sticky) return;
    const apply = () => { root.style.setProperty('--sticky-offset', `${Math.ceil(sticky.getBoundingClientRect().height)}px`); };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(sticky);
    return () => observer.disconnect();
  }, [weekStart, weekLabel, dated?.range]);

  function closeDialog() {
    setSelected(null);
    setSwap(false);
    setConfirmDay(false);
    setError('');
    requestAnimationFrame(() => triggerRef.current?.focus());
  }

  useEffect(() => {
    if (!selected) return;
    const node = dialogRef.current;
    const startEl = node?.querySelector<HTMLElement>('select, input, button.primary, button.close');
    startEl?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeDialog();
      if (event.key === 'Tab' && node) {
        const items = [...node.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter(el => !el.hasAttribute('disabled') && el.tabIndex !== -1);
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [selected, swap]);


  function successMessage(form: FormData) {
    const op = String(form.get('operation') || '');
    if (op === 'claim') return 'Slot claimed for this week.';
    if (op === 'release') return 'Slot released.';
    if (op === 'reset') return 'Regular booking restored.';
    if (form.get('offer') || form.get('target') || form.get('other')) return 'Swap request sent.';
    return 'Booking updated.';
  }

  function submit(action: (form: FormData) => Promise<ActionResult>, form: FormData) {
    runOnce(() => new Promise<void>(done => {
      setError('');
      start(async () => {
        try {
          const result = await action(form);
          if (result?.error) { setError(result.error); return; }
          setStatus(successMessage(form));
          setSelected(null);
          setSwap(false);
          setConfirmDay(false);
        } catch {
          setError(GENERIC_ERROR);
        } finally {
          done();
        }
      });
    }));
  }

  function openCell(cell: Cell, button: HTMLElement) {
    triggerRef.current = button;
    setSelected(cell);
    setError('');
    setSwap(false);
    setConfirmDay(false);
    setTarget('');
    setTargetEnd(cell.slot);
    setOfferCells([]);
  }

  const targetCells = (() => {
    if (!selected || !target) return [];
    const [dayCode, room, startSlot] = target.split('|');
    const stop = slots.indexOf(targetEnd);
    const startIdx = slots.indexOf(startSlot);
    if (startIdx < 0 || stop < startIdx) return [];
    return slots.slice(startIdx, stop + 1)
      .filter(slot => slot !== lunchSlot)
      .map(slot => map.get(key(dayCode, room, slot)))
      .filter((cell): cell is Cell => !!cell);
  })();

  return (
    <div className={`timetable${readOnly ? ' read-only' : ''}`} ref={rootRef}>
      {status && <p className="status-banner toast" role="status">{status}</p>}
      <div className="timetable-sticky" ref={stickyRef}>
        <WeekContext week={dated} label={weekLabel} />
        <div className="day-tabs no-print" role="group" aria-label="Choose a day">
          {days.map(code => {
            const info = dated?.days.find(item => item.day === code);
            return (
              <button
                type="button"
                key={code}
                className={day === code ? 'active' : ''}
                aria-pressed={day === code}
                onClick={() => {
                  setDay(code);
                  rootRef.current?.scrollIntoView({ block: 'start' });
                }}
              >
                {dayNames[code].slice(0, 3)}
                {info && <small>{info.dayOfMonth}</small>}
              </button>
            );
          })}
        </div>
      </div>

      {week && session.role === 'staff' && (
        <details className="my-week">
          <summary>My week <span>{mine.length} {mine.length === 1 ? 'booking' : 'bookings'}</span></summary>
          {mine.length === 0 ? (
            <p className="empty-state">You have no bookings this week — tap any Free slot to claim one.</p>
          ) : (
            <>
              <p>Select the slots you no longer need, then release them together.</p>
              <form action={form => form.has('selected') ? submit(changeCells, form) : setError('Tick at least one slot to release.')}>
                <input type="hidden" name="week" value={week} />
                <input type="hidden" name="operation" value="release" />
                <input type="hidden" name="bulk" value="1" />
                <div className="booking-list">
                  {mine.map(cell => (
                    <label key={key(cell.day, cell.room, cell.slot)}>
                      <input type="checkbox" name="selected" value={key(cell.day, cell.room, cell.slot)} onChange={() => setError('')} />
                      {dayText(cell.day)} · {cell.room} · {slotLabel(cell.slot)}
                    </label>
                  ))}
                </div>
                <button className="primary" disabled={pending}>{pending ? 'Releasing…' : 'Release selected'}</button>
              </form>
            </>
          )}
          {error && !selected && <p className="error" role="alert">{error}</p>}
        </details>
      )}

      <div className="grid-stack">
        {days.map(code => {
          const info = dated?.days.find(item => item.day === code);
          return (
            <section key={code} className={`day-block ${code} ${day === code ? 'chosen' : ''}`}>
              <div className="day-heading">
                <h2>{info ? <><span className="day-name">{dayNames[code]}</span><span className="day-date">{info.dateLabel}</span></> : dayNames[code]}</h2>
                <span>TEACHING ROOMS</span>
              </div>
              <div className="table-scroll">
                <table className="booking-table">
                  <thead><tr><th>Time</th>{rooms.map(room => <th key={room}>{room}</th>)}</tr></thead>
                  <tbody>
                    {slots.map(slot => (
                      <tr key={slot} className={slot === lunchSlot ? 'lunch' : ''}>
                        <th>{slotLabel(slot)}</th>
                        {rooms.map(room => {
                          const cell = map.get(key(code, room, slot))!;
                          const own = owns(cell.name, session.name);
                          return (
                            <td key={room} className={`${!cell.name ? 'free' : ''} ${own ? 'own' : ''} ${cell.name && labels.includes(cell.name) ? 'label-cell' : ''} ${cell.overridden ? 'changed' : ''}`}>
                              {slot === lunchSlot ? <span>{room === rooms[3] ? 'Lunch' : ''}</span> : (
                                <button
                                  onClick={event => openCell(cell, event.currentTarget)}
                                  title={cell.name || 'Free'}
                                  aria-label={`${dayText(code)}, ${room}, ${slotLabel(slot)}: ${cell.name || 'Free'}${cell.overridden ? ', changed this week' : ''}`}
                                >
                                  <span className="cell-text">{cell.name || 'Free'}</span>
                                  {cell.overridden && <span className="dot" title="Changed this week" aria-hidden="true" />}
                                </button>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}
      </div>

      {selected && (
        <div className="modal-backdrop" onClick={closeDialog}>
          <div
            className="dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
            ref={dialogRef}
            onClick={event => event.stopPropagation()}
          >
            <button className="close" onClick={closeDialog} aria-label="Close">×</button>
            <p className="eyebrow">{week ? 'WEEKLY BOOKING' : 'REGULAR ROTA'}</p>
            <h2 id="dialog-title">{dayText(selected.day)} · {selected.room}</h2>
            <p>{slotLabel(selected.slot)} <strong> / {selected.name || 'Free'}</strong></p>
            {error && <p className="error" role="alert">{error}</p>}
            {readOnly ? <p>Archived – read only.</p> : (!week && session.role === 'staff') ? <p>The regular rota is managed by music admin.</p> : week && session.role === 'staff' && selected.name && !owns(selected.name, session.name) ? (
              <>
                <p>Booked by {selected.name}.</p>
                {selected.name.includes('/') || labels.includes(selected.name) || !teachers.includes(selected.name) ? (
                  <p>Shared bookings and labels cannot be swapped.</p>
                ) : !offers.length ? (
                  <p>You need a booking in this week to offer in exchange.</p>
                ) : (
                  <form action={form => submit(proposeSwap, form)}>
                    <input type="hidden" name="week" value={week} />
                    <input type="hidden" name="target" value={key(selected.day, selected.room, selected.slot)} />
                    <fieldset className="fieldset-block">
                      <legend>You receive</legend>
                      <label>Their slots through
                        <select name="targetEnd" value={targetEnd} onChange={e => setTargetEnd(e.target.value)}>
                          {slots.slice(slots.indexOf(selected.slot)).filter((slot, index, all) => all.slice(0, index + 1).every(s => map.get(key(selected.day, selected.room, s))?.name === selected.name && s !== lunchSlot)).map(slot => (
                            <option key={slot} value={slot}>{slotLabel(slot)}</option>
                          ))}
                        </select>
                      </label>
                    </fieldset>
                    <OfferPicker key={targetEnd} blocks={offers} count={slots.indexOf(targetEnd) - slots.indexOf(selected.slot) + 1} dayText={dayText} onOfferChange={setOfferCells} />
                    <label>Note <small>(optional)</small><input name="note" /></label>
                    {offerCells.length > 0 && (
                      <div className="exchange-preview" aria-live="polite">
                        <strong>You give</strong> {rangeLabel(offerCells, dayText)}
                        <strong>You get</strong> {rangeLabel(slots.slice(slots.indexOf(selected.slot), slots.indexOf(targetEnd) + 1).filter(s => s !== lunchSlot).map(s => map.get(key(selected.day, selected.room, s))!).filter(Boolean), dayText)}
                      </div>
                    )}
                    <div className="dialog-actions">
                      <button className="primary" disabled={pending}>{pending ? 'Sending…' : `Ask ${selected.name} to swap`}</button>
                    </div>
                  </form>
                )}
              </>
            ) : (
              <form action={form => submit(!week ? editRota : swap ? (session.role === 'admin' ? adminSwap : proposeSwap) : changeCells, form)}>
                <input type="hidden" name="day" value={selected.day} />
                <input type="hidden" name="room" value={selected.room} />
                <input type="hidden" name="slot" value={selected.slot} />
                {week && <input type="hidden" name="week" value={week} />}
                {!(swap && session.role === 'staff') && (
                  <label>To slot
                    <select name="end" defaultValue={selected.slot}>
                      {slots.slice(slots.indexOf(selected.slot)).filter(slot => slot !== lunchSlot && !(selected.slot < lunchSlot && slot > lunchSlot)).map(slot => (
                        <option key={slot} value={slot}>{slotLabel(slot)}</option>
                      ))}
                    </select>
                  </label>
                )}
                {!week ? (
                  <>
                    <label>Name<input name="name" list="names" defaultValue={selected.name?.split('/')[0] || ''} /></label>
                    <label>Second name <small>(optional, for a shared room)</small><input name="second" list="names" defaultValue={selected.name?.split('/')[1] || ''} /></label>
                    <datalist id="names">{[...teachers, ...labels].map(name => <option key={name} value={name} />)}</datalist>
                    <div className="dialog-actions">
                      <button className="primary" name="operation" value="apply" disabled={pending}>{pending ? 'Saving…' : 'Apply to regular rota'}</button>
                      <button name="operation" value="clear" disabled={pending}>{pending ? 'Saving…' : 'Clear these slots'}</button>
                    </div>
                  </>
                ) : session.role === 'admin' ? (
                  <>
                    {swap ? (
                      <>
                        <input type="hidden" name="first" value={selected.name || ''} />
                        <input type="hidden" name="second" value={adminTeacher} />
                        <fieldset className="fieldset-block">
                          <legend>Swap with</legend>
                          <label>Teacher
                            <select required value={adminTeacher} onChange={event => { setAdminTeacher(event.target.value); setAdminTarget(''); }}>
                              <option value="" disabled>Choose a teacher</option>
                              {adminTeachers.map(name => <option key={name}>{name}</option>)}
                            </select>
                          </label>
                          {adminTeacher && (
                            <label>Their booking
                              <select name="other" required value={adminTarget} onChange={event => setAdminTarget(event.target.value)}>
                                <option value="" disabled>Choose a booking</option>
                                {adminBlocks.filter(block => block[0].name === adminTeacher).map(block => (
                                  <option key={key(block[0].day, block[0].room, block[0].slot)} value={JSON.stringify(block)}>{rangeLabel(block, dayText)}</option>
                                ))}
                              </select>
                            </label>
                          )}
                          {adminTarget && (
                            <label>Their slots through
                              <select name="otherEnd" key={adminTarget}>
                                {(JSON.parse(adminTarget) as Cell[]).map(c => <option key={c.slot} value={c.slot}>{slotLabel(c.slot)}</option>)}
                              </select>
                            </label>
                          )}
                        </fieldset>
                        <div className="dialog-actions">
                          <button className="primary" disabled={pending}>{pending ? 'Saving…' : 'Swap these bookings'}</button>
                          <button type="button" onClick={() => setSwap(false)}>Back</button>
                        </div>
                      </>
                    ) : (
                      <>
                        <label>Booking name <small>(leave blank for free)</small><input name="name" list="names" defaultValue={selected.name || ''} /></label>
                        <datalist id="names">{[...teachers, ...labels].map(name => <option key={name} value={name} />)}</datalist>
                        <div className="dialog-actions">
                          <button className="primary" name="operation" value="admin" disabled={pending}>{pending ? 'Saving…' : 'Save for this week'}</button>
                          <button name="operation" value="reset" disabled={pending}>{pending ? 'Saving…' : 'Reset to regular rota'}</button>
                          {selected.name && teachers.includes(selected.name) && !labels.includes(selected.name) && !selected.name.includes('/') && (
                            <button type="button" onClick={() => { setAdminTarget(''); setAdminTeacher(''); setSwap(true); }}>Swap with another booking</button>
                          )}
                        </div>
                      </>
                    )}
                  </>
                ) : swap ? (
                  <>
                    <fieldset className="fieldset-block">
                      <legend>You receive</legend>
                      <label>Swap with
                        <select name="target" required value={target} onChange={event => { setTarget(event.target.value); setTargetEnd(event.target.value.split('|')[2]); }}>
                          <option value="" disabled>Choose another teacher’s booking</option>
                          {other.map(cell => <option key={key(cell.day, cell.room, cell.slot)} value={key(cell.day, cell.room, cell.slot)}>{cell.name} · {compactDay(dayText(cell.day))} · {cell.room} · {slotLabel(cell.slot)}</option>)}
                        </select>
                      </label>
                      {target && (
                        <label>Swap through
                          <select name="targetEnd" value={targetEnd} onChange={e => setTargetEnd(e.target.value)}>
                            {slots.slice(slots.indexOf(target.split('|')[2])).filter((slot, index, all) => all.slice(0, index + 1).every(s => s !== lunchSlot && map.get(key(target.split('|')[0], target.split('|')[1], s))?.name === map.get(target)?.name)).map(slot => (
                              <option key={slot} value={slot}>{slotLabel(slot)}</option>
                            ))}
                          </select>
                        </label>
                      )}
                    </fieldset>
                    {offers.length > 0 && (
                      <OfferPicker
                        key={target + '|' + targetEnd}
                        blocks={offers}
                        initial={Math.max(0, offers.findIndex(b => b.some(c => key(c.day, c.room, c.slot) === key(selected.day, selected.room, selected.slot))))}
                        count={target ? slots.indexOf(targetEnd) - slots.indexOf(target.split('|')[2]) + 1 : 1}
                        dayText={dayText}
                        onOfferChange={setOfferCells}
                      />
                    )}
                    <label>Note <small>(optional)</small><input name="note" /></label>
                    {offerCells.length > 0 && targetCells.length > 0 && (
                      <div className="exchange-preview" aria-live="polite">
                        <strong>You give</strong> {rangeLabel(offerCells, dayText)}
                        <strong>You get</strong> {rangeLabel(targetCells, dayText)}
                      </div>
                    )}
                    <div className="dialog-actions">
                      <button className="primary" disabled={pending}>{pending ? 'Sending…' : 'Send swap request'}</button>
                      <button type="button" onClick={() => setSwap(false)}>Back</button>
                    </div>
                  </>
                ) : (
                  <div className="dialog-actions">
                    {owns(selected.name, session.name) ? (
                      <>
                        <button className="primary" name="operation" value="release" disabled={pending}>{pending ? 'Releasing…' : 'Release this slot for this week'}</button>
                        {selected.name === session.name && <button type="button" onClick={() => setSwap(true)}>Propose swap</button>}
                      </>
                    ) : !selected.name && <button className="primary" name="operation" value="claim" disabled={pending}>{pending ? 'Claiming…' : 'Claim for this week'}</button>}
                    {selected.overridden && (owns(selected.template, session.name) || selected.updated_by === session.name) && (
                      <button name="operation" value="reset" disabled={pending}>{pending ? 'Saving…' : 'Restore regular booking'}</button>
                    )}
                  </div>
                )}
              </form>
            )}
            {week && session.role === 'staff' && owns(selected.name, session.name) && !swap && (
              confirmDay ? (
                <div className="text-action" style={{ cursor: 'default' }}>
                  <p>Release all {mine.filter(cell => cell.day === selected.day).length} slots on {dayText(selected.day)}?</p>
                  <div className="confirm-row">
                    <form action={form => submit(changeCells, form)}>
                      <input type="hidden" name="week" value={week} />
                      <input type="hidden" name="operation" value="release" />
                      {mine.filter(cell => cell.day === selected.day).map(cell => <input key={key(cell.day, cell.room, cell.slot)} type="hidden" name="selected" value={key(cell.day, cell.room, cell.slot)} />)}
                      <button className="danger" disabled={pending}>{pending ? 'Releasing…' : 'Confirm'}</button>
                    </form>
                    <button type="button" onClick={() => setConfirmDay(false)}>Cancel</button>
                  </div>
                </div>
              ) : (
                <button type="button" className="text-action" disabled={pending} onClick={() => setConfirmDay(true)}>Release my whole day</button>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
