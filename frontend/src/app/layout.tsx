import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';

export const metadata: Metadata = {
  title: 'Fasana',
  description: 'Share your thoughts, confessions and life lessons anonymously',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-void-950 text-ghost-100 font-body antialiased">
        <AuthProvider>
          <div className="aurora-bg" />
          <div className="flex min-h-screen">
            <Navbar />
            <main className="flex-1 md:ml-64 min-h-screen pb-20 md:pb-0">
              {children}
            </main>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}