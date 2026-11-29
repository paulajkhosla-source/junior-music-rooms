'use client';
import { useFormStatus } from 'react-dom';

export default function SubmitButton({
  children,
  pendingLabel = 'Saving…',
  className,
  name,
  value,
  title,
}: {
  children: React.ReactNode;
  pendingLabel?: string;
  className?: string;
  name?: string;
  value?: string;
  title?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button className={className} name={name} value={value} title={title} disabled={pending}>
      {pending ? pendingLabel : children}
    </button>
  );
}
