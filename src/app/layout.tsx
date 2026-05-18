import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'Prowider | Intelligent Lead Distribution Engine',
  description: 'A highly concurrency-safe, real-time lead allocation and distribution panel for service providers.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="app-container">
          <header className="nav-bar">
            <Link href="/" className="nav-logo" style={{ textDecoration: 'none' }}>
              PROWIDER<span style={{ color: 'var(--accent)' }}>.</span>
            </Link>
            <nav className="nav-links">
              <Link href="/request-service" className="nav-link">
                Request Service
              </Link>
              <Link href="/dashboard" className="nav-link">
                Dashboard
              </Link>
              <Link href="/test-tools" className="nav-link">
                Test Tools
              </Link>
            </nav>
          </header>

          <main className="main-content">
            {children}
          </main>

          <footer className="app-footer">
            <p>© {new Date().getFullYear()} Prowider Engine. Crafted for speed, reliability, and concurrency.</p>
          </footer>
        </div>
      </body>
    </html>
  );
}
