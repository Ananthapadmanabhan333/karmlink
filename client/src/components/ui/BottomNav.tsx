'use client';

import { clsx } from 'clsx';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, Clock, User, Briefcase, BarChart3 } from 'lucide-react';

const workerNavItems = [
  { href: '/worker/dashboard', icon: Home, label: 'Home' },
  { href: '/worker/requests', icon: Briefcase, label: 'Jobs' },
  { href: '/worker/earnings', icon: BarChart3, label: 'Earnings' },
  { href: '/worker/profile', icon: User, label: 'Profile' },
];

const customerNavItems = [
  { href: '/home', icon: Home, label: 'Home' },
  { href: '/search', icon: Search, label: 'Find' },
  { href: '/bookings', icon: Clock, label: 'Bookings' },
  { href: '/profile', icon: User, label: 'Profile' },
];

interface BottomNavProps {
  role?: 'worker' | 'customer';
}

export function BottomNav({ role = 'customer' }: BottomNavProps) {
  const pathname = usePathname();
  const items = role === 'worker' ? workerNavItems : customerNavItems;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-bottom z-40">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
        {items.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                'flex flex-col items-center justify-center gap-1 px-3 py-2 min-w-[64px]',
                'transition-colors duration-150',
                isActive ? 'text-primary-800' : 'text-gray-400 hover:text-gray-600'
              )}
            >
              <Icon 
                className={clsx('w-6 h-6', isActive && 'fill-primary-100')} 
                strokeWidth={isActive ? 2.5 : 2} 
              />
              <span className="text-xs font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
