'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Home, PlusCircle, Compass, Search, User, Feather } from 'lucide-react';

const navItems = [
  { href: '/feed', icon: Home, label: 'Feed' },
  { href: '/groups', icon: Compass, label: 'Groups' },
  { href: '/create', icon: PlusCircle, label: 'Share' },
  { href: '/search', icon: Search, label: 'Search' },
  { href: '/profile', icon: User, label: 'Profile' },
];

export default function Navbar() {
  const pathname = usePathname();
  const { user } = useAuth();

  return (
    <>
      {/* Desktop sidebar */}
      <nav className="hidden md:flex fixed left-0 top-0 h-full w-64 flex-col glass border-r border-white/5 z-50 p-6">
        <Link href="/" className="flex items-center gap-3 mb-10">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-purple-800 flex items-center justify-center shadow-lg shadow-violet-900/50">
            <Feather size={18} className="text-white" />
          </div>
          <div>
            <span className="font-display text-lg font-semibold text-ghost-100">
              Fasana
            </span>
            <span className="block text-xs text-ghost-400 -mt-1">
              Give Voice to Silence
            </span>
          </div>
        </Link>

        <div className="flex flex-col gap-1 flex-1">
          {navItems.map(({ href, icon: Icon, label }) => {
            const isActive = pathname === href || pathname.startsWith(href + '/');

            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${isActive
                  ? 'bg-violet-600/20 text-violet-300 border border-violet-500/30'
                  : 'text-ghost-400 hover:text-ghost-200 hover:bg-white/5'
                  }`}
              >
                <Icon
                  size={18}
                  className={
                    isActive ? 'text-violet-400' : 'group-hover:text-ghost-300'
                  }
                />

                <span className="text-sm font-medium">{label}</span>

                {isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-violet-400" />
                )}
              </Link>
            );
          })}
        </div>

        {user && (
          <div className="mt-auto pt-6 border-t border-white/5">
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center text-xs font-bold text-white">
                {user?.anonymous_name?.[0] || '?'}
              </div>

              <div className="min-w-0">
                <p className="text-xs font-medium text-ghost-200 truncate">
                  {user.anonymous_name}
                </p>

                <p className="text-xs text-ghost-500">
                  {user?.post_count ?? 0} thoughts
                </p>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 glass border-t border-white/5 z-50 px-2 py-2 safe-area-bottom">
        <div className="flex justify-around items-center">
          {navItems.map(({ href, icon: Icon, label }) => {
            const isActive = pathname === href || pathname.startsWith(href + '/');

            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all ${isActive ? 'text-violet-400' : 'text-ghost-500'
                  }`}
              >
                <Icon size={20} />
                <span className="text-[10px]">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}