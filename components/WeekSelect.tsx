'use client';

type WeekOption = { id: number; start_date: string; title: string; note?: string };

export default function WeekSelect({ weeks, value }: { weeks: WeekOption[]; value: string }) {
  return (
    <select
      id="week-select"
      name="week"
      defaultValue={value}
      onChange={event => event.currentTarget.form?.requestSubmit()}
    >
      {weeks.map(week => (
        <option value={week.start_date} key={week.id}>
          {week.title}{week.note || ''}
        </option>
      ))}
    </select>
  );
}
