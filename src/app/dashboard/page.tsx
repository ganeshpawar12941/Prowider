'use client';

import React, { useEffect, useState } from 'react';
import { User, ShieldCheck, Mail, RefreshCw, Calendar, MapPin, Hash } from 'lucide-react';

export default function ProviderDashboard() {
  const [providers, setProviders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProviderData = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setSyncing(true);

    try {
      const response = await fetch('/api/providers');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to sync dashboard.');
      }

      setProviders(data.providers || []);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to fetch real-time provider sync.');
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  };

  useEffect(() => {
    fetchProviderData();

    const interval = setInterval(() => {
      fetchProviderData(true);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '2.5rem'
      }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem', color: 'var(--text-main)' }}>
            Provider Allocations Dashboard
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Real-time status overview of provider quotas and allocated leads.
          </p>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          padding: '0.5rem 1rem',
          borderRadius: '8px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: syncing ? 'var(--warning)' : 'var(--success)',
            boxShadow: syncing ? '0 0 8px var(--warning)' : '0 0 8px var(--success)',
            transition: 'all 0.3s ease'
          }} />
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {syncing ? 'Syncing...' : 'LiveSync Connected'}
          </span>
          <button
            onClick={() => fetchProviderData()}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-dim)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              padding: 0
            }}
          >
            <RefreshCw size={14} className={syncing ? 'spin-anim' : ''} style={{ transition: 'transform 0.5s' }} />
          </button>
        </div>
      </div>

      {error && (
        <div style={{
          backgroundColor: 'var(--error-glow)',
          border: '1px solid var(--error)',
          borderRadius: '8px',
          padding: '1rem',
          color: 'var(--error)',
          fontSize: '0.9rem',
          marginBottom: '2rem',
          fontWeight: 500
        }}>
          Error syncing dashboard: {error}
        </div>
      )}

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '350px', gap: '1rem' }}>
          <div style={{ width: '32px', height: '32px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Loading system dashboard...</p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
          gap: '1.5rem'
        }}>
          {providers.map((provider) => {
            const quotaPercentage = (provider.remainingQuota / provider.monthlyQuota) * 100;
            let quotaColor = 'var(--success)';
            let quotaBadgeColor = 'var(--success)';
            let quotaBg = 'var(--success-glow)';

            if (provider.remainingQuota <= 3) {
              quotaColor = 'var(--error)';
              quotaBadgeColor = 'var(--error)';
              quotaBg = 'var(--error-glow)';
            } else if (provider.remainingQuota <= 6) {
              quotaColor = 'var(--warning)';
              quotaBadgeColor = 'var(--warning)';
              quotaBg = 'var(--warning-glow)';
            }

            return (
              <div
                key={provider._id}
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '12px',
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1.25rem',
                  boxShadow: 'var(--shadow-lg)'
                }}
              >
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '8px',
                      backgroundColor: 'var(--bg-panel)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--primary)'
                    }}>
                      <User size={18} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                        {provider.name}
                      </h3>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Code: {provider.code}</span>
                    </div>
                  </div>
                  <span style={{
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    padding: '0.25rem 0.5rem',
                    borderRadius: '4px',
                    textTransform: 'uppercase',
                    backgroundColor: quotaBg,
                    color: quotaBadgeColor,
                    border: `1px solid ${quotaBadgeColor}33`
                  }}>
                    {provider.remainingQuota > 0 ? 'Active' : 'Exhausted'}
                  </span>
                </div>

                {/* Quota Progress */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Remaining Quota</span>
                    <span style={{ fontWeight: 700, color: quotaColor }}>
                      {provider.remainingQuota} / {provider.monthlyQuota}
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--bg-panel)', borderRadius: '999px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${quotaPercentage}%`,
                        backgroundColor: quotaColor,
                        transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
                      }}
                    />
                  </div>
                </div>

                {/* Total Leads Received Counter */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  backgroundColor: 'var(--bg-panel)',
                  padding: '0.75rem 1rem',
                  borderRadius: '6px',
                  border: '1px solid var(--border-color)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    <ShieldCheck size={16} style={{ color: 'var(--accent)' }} />
                    <span>Allocated Leads Count</span>
                  </div>
                  <span style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.95rem' }}>
                    {provider.leadsReceivedCount}
                  </span>
                </div>

                {/* Leads Stream */}
                <div>
                  <h4 style={{
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    color: 'var(--text-muted)',
                    marginBottom: '0.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em'
                  }}>
                    <Mail size={14} />
                    <span>Assigned Leads ({provider.assignedLeads?.length || 0})</span>
                  </h4>

                  {provider.assignedLeads && provider.assignedLeads.length > 0 ? (
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem',
                      maxHeight: '180px',
                      overflowY: 'auto',
                      paddingRight: '0.25rem'
                    }}>
                      {provider.assignedLeads.map((lead: any) => (
                        <div
                          key={lead._id}
                          style={{
                            padding: '0.75rem',
                            backgroundColor: 'var(--bg-panel)',
                            borderRadius: '6px',
                            border: '1px solid var(--border-color)'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                            <span style={{ color: 'var(--text-main)', fontWeight: 700, fontSize: '0.85rem' }}>{lead.name}</span>
                            <span style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '0.75rem' }}>{lead.serviceType}</span>
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <Hash size={10} /> {lead.phoneNumber}
                            </span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <MapPin size={10} /> {lead.city}
                            </span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <Calendar size={10} />
                              {new Date(lead.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{
                      padding: '1.5rem',
                      textAlign: 'center',
                      border: '1px dashed var(--border-color)',
                      borderRadius: '6px'
                    }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>No leads assigned yet.</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <style jsx global>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .spin-anim {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
}
