'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function NavLinks({ admin, badge }: { admin: boolean; badge: React.ReactNode }) {
  const path = usePathname() || '/';
  const link = (href: string, label: React.ReactNode, current: boolean) => (
    <Link href={href} aria-current={current ? 'page' : undefined}>{label}</Link>
  );
  return (
    <nav>
      {link('/', <>Booking sheet{badge}</>, path === '/' || path.startsWith('/week'))}
      {link('/rota', 'Regular rota', path.startsWith('/rota'))}
      {link('/help', 'Help', path.startsWith('/help'))}
      {admin ? link('/admin', 'Admin', path.startsWith('/admin')) : null}
    </nav>
  );
}
