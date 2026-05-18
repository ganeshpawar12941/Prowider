'use client';

import React, { useState } from 'react';
import { Play, RotateCcw, AlertTriangle, ShieldCheck, Terminal, Cpu, Radio, Sparkles } from 'lucide-react';

export default function TestTools() {
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const [webhookEventId, setWebhookEventId] = useState('evt_test_99999');
  const [loading, setLoading] = useState(false);

  const addLog = (message: string) => {
    const time = new Date().toLocaleTimeString([], { hour12: false });
    setConsoleLogs((prev) => [`[${time}] ${message}`, ...prev]);
  };

  const clearLogs = () => {
    setConsoleLogs([]);
  };

  const triggerQuotaReset = async () => {
    setLoading(true);
    const randEventId = 'evt_reset_' + Math.random().toString(36).substring(2, 9);
    addLog(`Initiating Quota Reset Webhook. EventId: ${randEventId}`);

    try {
      const res = await fetch('/api/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId: randEventId }),
      });
      const data = await res.json();
      
      if (res.ok) {
        addLog(`Webhook Success: ${data.message}`);
      } else {
        addLog(`Webhook Failed: ${data.message || 'Error'}`);
      }
    } catch (err: any) {
      addLog(`Error triggering webhook: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const triggerIdempotencyTest = async () => {
    if (!webhookEventId.trim()) {
      alert('Please specify an Event ID');
      return;
    }
    setLoading(true);
    addLog(`Dispatching Webhook with EventId: ${webhookEventId}`);

    try {
      const res = await fetch('/api/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId: webhookEventId }),
      });
      const data = await res.json();
      
      if (res.ok) {
        if (data.duplicated) {
          addLog(`SUCCESS (IDEMPOTENT MATCH): Server blocked duplicate run. Response: "${data.message}"`);
        } else {
          addLog(`SUCCESS (INITIAL EXECUTION): Quota reset complete. Response: "${data.message}"`);
        }
      } else {
        addLog(`Webhook Failed: ${data.message || 'Error'}`);
      }
    } catch (err: any) {
      addLog(`Error during webhook test: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const triggerConcurrencyTest = async () => {
    setLoading(true);
    clearLogs();
    addLog('🚀 STARTING 10x SIMULTANEOUS CONCURRENCY TEST...');
    addLog('Generating 10 concurrent requests to /api/lead in parallel (Promise.all)...');

    const testLeads = [
      { name: 'Rohan Mehta', phoneNumber: '9876500001', city: 'Mumbai', serviceType: 'Service1', description: 'Immediate electrical repair needed.' },
      { name: 'Priya Sharma', phoneNumber: '9876500002', city: 'Bangalore', serviceType: 'Service1', description: 'Water filter installation request.' },
      { name: 'Amit Patel', phoneNumber: '9876500003', city: 'Ahmedabad', serviceType: 'Service1', description: 'General plumbing inspection.' },
      { name: 'Sunita Rao', phoneNumber: '9876500004', city: 'Hyderabad', serviceType: 'Service1', description: 'Routine home servicing.' },
      { name: 'Rohan Mehta Duplicate Check', phoneNumber: '9876500001', city: 'Mumbai', serviceType: 'Service1', description: 'Duplicate submission.' },
      { name: 'Vikram Singh', phoneNumber: '9876500005', city: 'New Delhi', serviceType: 'Service2', description: 'Split AC repair.' },
      { name: 'Deepa Krishnan', phoneNumber: '9876500006', city: 'Chennai', serviceType: 'Service2', description: 'Kitchen wiring layout check.' },
      { name: 'Anil Deshmukh', phoneNumber: '9876500007', city: 'Pune', serviceType: 'Service2', description: 'Drainage pipe leakage repair.' },
      { name: 'Vikram Singh Duplicate Check', phoneNumber: '9876500005', city: 'New Delhi', serviceType: 'Service2', description: 'Duplicate submission.' },
      { name: 'Karan Malhotra', phoneNumber: '9876500008', city: 'Gurugram', serviceType: 'Service3', description: 'Home deep cleaning service.' },
    ];

    try {
      const requests = testLeads.map((lead, idx) => {
        return fetch('/api/lead', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(lead),
        }).then(async (res) => {
          const data = await res.json();
          return {
            id: idx + 1,
            name: lead.name,
            phone: lead.phoneNumber,
            service: lead.serviceType,
            status: res.status,
            ok: res.ok,
            data,
          };
        });
      });

      const results = await Promise.all(requests);

      let successCount = 0;
      let duplicateBlockedCount = 0;
      let quotaExhaustedCount = 0;

      results.forEach((res) => {
        if (res.ok) {
          successCount++;
          const providerNames = res.data.lead?.assignedProviders?.map((p: any) => p.name).join(', ') || 'None';
          addLog(`[Req #${res.id}] ✅ 201 Created: "${res.name}" successfully assigned to: [${providerNames}]`);
        } else {
          if (res.status === 409) {
            duplicateBlockedCount++;
            addLog(`[Req #${res.id}] 🛑 409 Conflict: Blocked duplicate lead for phone "${res.phone}" + "${res.service}". DB Index constraint working perfectly!`);
          } else if (res.status === 422) {
            quotaExhaustedCount++;
            addLog(`[Req #${res.id}] ⚠️ 422 Unprocessable: Blocked assignment due to quota exhaustion: "${res.data.message}"`);
          } else {
            addLog(`[Req #${res.id}] ❌ Error ${res.status}: ${res.data.message || 'Unknown error'}`);
          }
        }
      });

      addLog('--- CONCURRENCY SIMULATION METRICS ---');
      addLog(`📊 TOTAL DISPATCHED: 10`);
      addLog(`✅ SUCCESSFUL ASSIGNMENTS: ${successCount}`);
      addLog(`🛑 BLOCKED DUPLICATES (DB UNIQUE KEY): ${duplicateBlockedCount}`);
      addLog(`⚠️ BLOCKED QUOTA EXHAUSTED: ${quotaExhaustedCount}`);
      addLog('--------------------------------------');

    } catch (err: any) {
      addLog(`Error executing concurrency: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const triggerClearLeads = async () => {
    setLoading(true);
    addLog('Requesting database lead history purge...');
    try {
      const res = await fetch('/api/clear-leads', {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok) {
        addLog(`🧹 DATABASE CLEARED: ${data.message}`);
        addLog(`Purged ${data.deletedLeadsCount || 0} existing lead documents.`);
      } else {
        addLog(`❌ Database Cleanup Failed: ${data.message || 'Error'}`);
      }
    } catch (err: any) {
      addLog(`Error clearing data: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem', color: 'var(--text-main)' }}>
          Diagnostic Control Panel
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          Verify and simulate webhook idempotency, manual quota resets, and concurrent parallel submissions.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '1.5rem',
        alignItems: 'start'
      }}>
        {/* Left Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Action 1 */}
          <div style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '12px',
            padding: '1.5rem',
            boxShadow: 'var(--shadow-lg)'
          }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <RotateCcw size={16} style={{ color: 'var(--accent)' }} />
              <span>Quota Reset Webhook</span>
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.25rem', lineHeight: '1.4' }}>
              Triggers a secure, payment-success simulated webhook. Resets all 8 provider remaining quotas back to 10.
            </p>
            <button
              onClick={triggerQuotaReset}
              disabled={loading}
              style={{
                width: '100%',
                padding: '0.65rem 1rem',
                backgroundColor: 'var(--primary)',
                border: 'none',
                borderRadius: '6px',
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.85rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                cursor: 'pointer'
              }}
              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--primary-hover)')}
              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'var(--primary)')}
            >
              Trigger Quota Reset
            </button>
          </div>

          {/* Action 2 */}
          <div style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '12px',
            padding: '1.5rem',
            boxShadow: 'var(--shadow-lg)'
          }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <Radio size={16} style={{ color: 'var(--accent)' }} />
              <span>Idempotency Verification</span>
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.25rem', lineHeight: '1.4' }}>
              Enter an Event ID and click trigger twice. The second attempt must be identified and safely blocked at the database layer.
            </p>
            
            <div style={{ marginBottom: '1rem' }}>
              <input
                style={{
                  width: '100%',
                  padding: '0.6rem 0.75rem',
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '6px',
                  color: 'var(--text-main)',
                  fontSize: '0.9rem'
                }}
                type="text"
                value={webhookEventId}
                onChange={(e) => setWebhookEventId(e.target.value)}
                placeholder="e.g. evt_938102"
              />
            </div>
            
            <button
              onClick={triggerIdempotencyTest}
              disabled={loading}
              style={{
                width: '100%',
                padding: '0.65rem 1rem',
                backgroundColor: '#ffffff',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                color: 'var(--text-main)',
                fontWeight: 700,
                fontSize: '0.85rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                cursor: 'pointer',
                boxShadow: 'var(--shadow-sm)'
              }}
              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-panel)')}
              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#ffffff')}
            >
              Test Idempotent Webhook
            </button>
          </div>

          {/* Action 3 */}
          <div style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '12px',
            padding: '1.5rem',
            boxShadow: 'var(--shadow-lg)'
          }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <Cpu size={16} style={{ color: 'var(--success)' }} />
              <span>Concurrency Stress Test</span>
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.25rem', lineHeight: '1.4' }}>
              Launches 10 lead generation requests simultaneously. Verifies concurrent round-robin shifts, optimistic version checks, and unique constraint blocks.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                onClick={triggerConcurrencyTest}
                disabled={loading}
                style={{
                  flex: '1 1 140px',
                  padding: '0.65rem 1rem',
                  backgroundColor: 'var(--success)',
                  border: 'none',
                  borderRadius: '6px',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.35rem'
                }}
              >
                <span>Run Stress Test</span>
                <Play size={12} />
              </button>
              <button
                onClick={triggerClearLeads}
                disabled={loading}
                style={{
                  flex: '1 1 140px',
                  padding: '0.65rem 1rem',
                  backgroundColor: '#ffffff',
                  border: '1px solid var(--border-color)',
                  borderRadius: '6px',
                  color: 'var(--text-main)',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-sm)'
                }}
                onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-panel)')}
                onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#ffffff')}
              >
                Clear Lead History
              </button>
            </div>
          </div>

        </div>

        {/* Right Log Console */}
        <div style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          padding: '1.5rem',
          boxShadow: 'var(--shadow-lg)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          minHeight: '400px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <Terminal size={16} style={{ color: 'var(--success)' }} />
              <span>Real-Time Logs Console</span>
            </h3>
            <button
              onClick={clearLogs}
              style={{
                padding: '0.3rem 0.6rem',
                backgroundColor: '#ffffff',
                border: '1px solid var(--border-color)',
                borderRadius: '4px',
                color: 'var(--text-muted)',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: 'var(--shadow-sm)'
              }}
              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-panel)')}
              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#ffffff')}
            >
              Clear Logs
            </button>
          </div>

          {consoleLogs.length > 0 ? (
            <div style={{
              flex: 1,
              backgroundColor: 'var(--bg-panel)',
              border: '1px solid var(--border-color)',
              borderRadius: '6px',
              padding: '1rem',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.8rem',
              color: '#047857', /* Professional deep green for contrast on light mode */
              overflowY: 'auto',
              maxHeight: '450px',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.35rem'
            }}>
              {consoleLogs.map((log, index) => (
                <div key={index} style={{ lineBreak: 'anywhere', lineHeight: '1.4', fontWeight: 500 }}>{log}</div>
              ))}
            </div>
          ) : (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
              padding: '3rem 1rem',
              border: '1px dashed var(--border-color)',
              borderRadius: '8px'
            }}>
              <Terminal size={24} style={{ color: 'var(--text-dim)', marginBottom: '0.5rem' }} />
              <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', margin: 0, fontWeight: 500 }}>Console idle. Run diagnostic triggers on the left.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
