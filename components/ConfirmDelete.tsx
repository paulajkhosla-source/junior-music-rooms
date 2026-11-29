'use client';
import { useEffect, useRef, useState } from 'react';
import SubmitButton from '@/components/SubmitButton';

export function ConfirmDelete({week,changes,permanent=false}:{week:string;changes:number;permanent?:boolean}) {
  const [open, setOpen] = useState(false);
  const cancel = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    cancel.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'Tab' && dialog.current) {
        const nodes = [...dialog.current.querySelectorAll<HTMLElement>('button, [href], input, select, textarea')].filter(el => !el.hasAttribute('disabled'));
        if (!nodes.length) return;
        const first = nodes[0], last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    const triggerButton = trigger.current;
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      (triggerButton || previous)?.focus();
    };
  }, [open]);
  const action = permanent ? 'Delete permanently' : 'Archive';
  return (
    <>
      <button type="button" ref={trigger} className={permanent ? 'danger-outline' : undefined} onClick={() => setOpen(true)}>{action}</button>
      {open && (
        <div className="modal-backdrop" onClick={e => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div ref={dialog} className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-delete-title" aria-describedby="confirm-delete-text">
            <h2 id="confirm-delete-title">{action} {week}?</h2>
            <p id="confirm-delete-text">{permanent ? `This permanently deletes the week and its ${changes} changes. This cannot be undone.` : 'This hides the week from teachers and keeps it in Archive. You can restore it later.'}</p>
            <div className="dialog-actions">
              <button type="button" ref={cancel} onClick={() => setOpen(false)}>Cancel</button>
              <SubmitButton className="danger" name="operation" value={permanent ? 'deleteWeek' : 'archiveWeek'} pendingLabel={permanent ? 'Deleting…' : 'Archiving…'}>{action}</SubmitButton>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
