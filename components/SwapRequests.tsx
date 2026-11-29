'use client';
import { useState, useTransition } from 'react';
import { decideSwap } from '@/app/actions';
import { describeRanges } from '@/lib/swaps';
import type { SwapRequest } from '@/lib/requests';
import { GENERIC_ERROR } from '@/lib/action-result';
import { singleFlight } from '@/lib/single-flight';

export default function SwapRequests({requests,name,admin=false}:{requests:SwapRequest[];name:string;admin?:boolean}) {
  const [error,setError]=useState('');
  const [pending,start]=useTransition();
  const [runOnce]=useState(singleFlight);
  const [status,setStatus]=useState('');
  if(!requests.length) return null;
  const ranges=(cells:SwapRequest['from_cells'],week:string)=><span className="swap-ranges">{describeRanges(cells,week).map(line=><span key={line}>{line}</span>)}</span>;
  const item=(r:SwapRequest)=>{
    const incoming=r.to_teacher===name;
    const week=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(r.start_date+'T12:00:00Z'));
    return (
      <div key={r.id} className={`swap-item${r.valid ? '' : ' stale'}`}>
        <div>
          <strong>Week of {week}</strong>
          {!r.valid && <div><span className="status-pill">Bookings changed — no longer available</span></div>}
          {admin
            ? <p className="swap-summary"><strong>{r.from_teacher}</strong> offered {ranges(r.from_cells,r.start_date)} for <strong>{r.to_teacher}</strong>&apos;s {ranges(r.to_cells,r.start_date)}</p>
            : incoming
              ? <p className="swap-summary"><strong>{r.from_teacher}</strong> would like to swap.<br/>You give: {ranges(r.to_cells,r.start_date)}<br/>You get: {ranges(r.from_cells,r.start_date)}</p>
              : <p className="swap-summary">Waiting for <strong>{r.to_teacher}</strong> to answer.<br/>You give: {ranges(r.from_cells,r.start_date)}<br/>You get: {ranges(r.to_cells,r.start_date)}</p>}
          {r.note && <p>Note: {r.note}</p>}
        </div>
        <form className="swap-actions" action={f=>{
          f.set('id',String(r.id));
          runOnce(()=>new Promise<void>(done=>start(async()=>{
            try {
              const result=await decideSwap(f);
              setError(result.error??'');
              if(!result.error) setStatus(incoming && f.get('operation')==='accept' ? 'Swap accepted.' : 'Request updated.');
            } catch {
              setError(GENERIC_ERROR);
            } finally { done(); }
          })));
        }}>
          {admin
            ? <button name="operation" value="cancel" disabled={pending}>{pending ? 'Saving…' : 'Cancel'}</button>
            : incoming
              ? <>{r.valid && <button className="primary" name="operation" value="accept" disabled={pending}>{pending ? 'Saving…' : 'Accept'}</button>}<button name="operation" value="decline" disabled={pending}>{pending ? 'Saving…' : (r.valid ? 'Decline' : 'Dismiss')}</button></>
              : <button name="operation" value="cancel" disabled={pending}>{pending ? 'Saving…' : 'Cancel'}</button>}
        </form>
      </div>
    );
  };
  const incoming=requests.filter(r=>r.to_teacher===name), outgoing=requests.filter(r=>r.from_teacher===name);
  return (
    <section className={admin ? 'swap-list' : 'swap-banner'}>
      {status && <p className="status-banner toast" role="status">{status}</p>}
      {admin ? requests.map(item) : <>
        {incoming.length>0 && <><h2>Waiting for your answer</h2>{incoming.map(item)}</>}
        {outgoing.length>0 && <><h2>Your requests</h2>{outgoing.map(item)}</>}
      </>}
      {error && <p className="error" role="alert">{error}</p>}
    </section>
  );
}
