import Link from 'next/link';

export default function Home() {
  return (
    <div>
      <div style={{ textAlign: 'center', margin: '4rem 0 3.5rem' }}>
        <h1 style={{
          fontSize: '2.5rem',
          fontWeight: 800,
          marginBottom: '1rem',
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          color: 'var(--primary)'
        }}>
          Lead Distribution Console
        </h1>
        <p style={{
          color: 'var(--text-muted)',
          fontSize: '1.05rem',
          maxWidth: '750px',
          margin: '0 auto',
          lineHeight: '1.6'
        }}>
          Intelligent, concurrency-safe distribution engine designed to coordinate lead assignments across multiple active providers dynamically, fairly, and with zero duplicate leaks.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '1.5rem',
        marginBottom: '3rem'
      }}>
        {/* Card 1 */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' }}>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
              Portal Ingestion
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', fontWeight: 700 }}>Service Portal</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.5' }}>
              Customer request interface. Employs unique compound index matching on phone number and service to strictly prevent duplicate entries at the database level.
            </p>
          </div>
          <Link href="/request-service" className="btn btn-primary" style={{ textDecoration: 'none', textAlign: 'center' }}>
            Open Service Portal
          </Link>
        </div>

        {/* Card 2 */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' }}>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
              Real-time Monitoring
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', fontWeight: 700 }}>Provider Hub</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.5' }}>
              High-performance monitor displaying provider remaining quotas, cumulative lead streams, and detailed reverse-chronological assignment histories.
            </p>
          </div>
          <Link href="/dashboard" className="btn btn-primary" style={{ textDecoration: 'none', textAlign: 'center' }}>
            Open Dashboard
          </Link>
        </div>

        {/* Card 3 */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' }}>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
              System Testing
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', fontWeight: 700 }}>Diagnostic Deck</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.5' }}>
              Simulates secure webhook events, verifies idempotency blocks, and launches 10 concurrent requests to test database locks.
            </p>
          </div>
          <Link href="/test-tools" className="btn btn-primary" style={{ textDecoration: 'none', textAlign: 'center' }}>
            Open Diagnostics
          </Link>
        </div>
      </div>

      {/* Core Technical Highlights Panel */}
      <div style={{
        backgroundColor: 'var(--bg-panel)',
        border: '1px solid var(--border-color)',
        borderRadius: '12px',
        padding: '2rem',
        boxShadow: 'var(--shadow-lg)'
      }}>
        <h3 style={{
          fontSize: '1.1rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          color: 'var(--primary)',
          marginBottom: '1.5rem'
        }}>
          Engine Architecture Overview
        </h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '2rem' }}>
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-main)', textTransform: 'uppercase', letterSpacing: '0.02em' }}>
              1. Hybrid Allocation
            </h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.5' }}>
              Dynamically maps mandatory service providers (like Provider 1 for Service1) alongside a circular round-robin preference scanner to distribute fair pool targets.
            </p>
          </div>

          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-main)', textTransform: 'uppercase', letterSpacing: '0.02em' }}>
              2. Concurrency Safety
            </h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.5' }}>
              Optimistic concurrency controls tracking version schemas prevent concurrent race conditions, maintaining strict quota thresholds under heavy loads.
            </p>
          </div>

          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-main)', textTransform: 'uppercase', letterSpacing: '0.02em' }}>
              3. Webhook Idempotency
            </h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.5' }}>
              Guarantees zero duplicate resets by logging unique transaction keys directly inside the database index before executing resets.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
