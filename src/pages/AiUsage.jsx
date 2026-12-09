import { useEffect, useState } from 'react';
import usePageMeta from '../hooks/usePageMeta.js';
import { supabase } from '../services/supabase.js';

const LIMIT = 10;
const TOTAL_CAP = 300;
const ymd = d => d.toISOString().slice(0, 10);

// AI usage (Task 71): designs used per user per day, last 7 days. Days are UTC, same as the AI functions.
export default function AiUsage() {
  usePageMeta('AI usage');
  const [rows, setRows] = useState(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const since = ymd(new Date(Date.now() - 6 * 86400000));
    supabase.from('ai_usage').select('user_id, day, count').gte('day', since)
      .order('day', { ascending: false }).order('count', { ascending: false })
      .then(({ data, error }) => {
        if (error) { setMsg('Could not load usage: ' + error.message); setRows([]); }
        else setRows(data || []);
      });
  }, []);

  if (!rows) return <section className="wrap">Loading...</section>;

  const today = ymd(new Date());
  const sum = l => l.reduce((a, r) => a + (r.count || 0), 0);
  const todayRows = rows.filter(r => r.day === today);
  const days = [...new Set(rows.map(r => r.day))].map(d => {
    const l = rows.filter(r => r.day === d);
    return { d, uses: sum(l), users: l.length };
  });
  const cell = { padding: '6px 8px', borderBottom: '1px solid #ddd', textAlign: 'left' };

  return (
    <section className="wrap narrow">
      <h1>AI usage</h1>
      <p className="note">AI designs and collections used. Each user can use {LIMIT} per day. Dates are in UTC.</p>
      {msg && <p role="alert">{msg}</p>}

      <div className="card">
        <p><strong>All users today:</strong> {sum(todayRows)} of {TOTAL_CAP} AI uses ({Math.round((sum(todayRows) / TOTAL_CAP) * 100)}%).</p>
        {sum(todayRows) >= TOTAL_CAP * 0.8 && <p role="alert" style={{ color: '#b00020', fontWeight: 700 }}>{sum(todayRows) >= TOTAL_CAP ? 'Overall daily AI limit reached. New AI requests are blocked until tomorrow (UTC).' : 'Warning: over 80% of the overall daily AI limit is used.'}</p>}
        <p><strong>Today:</strong> {sum(todayRows)} uses by {todayRows.length} users, {todayRows.filter(r => r.count >= LIMIT).length} at the daily limit.</p>
      </div>

      <h2>Today by user</h2>
      {todayRows.length === 0 ? <p>No AI use today yet.</p> : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr><th style={cell}>User ID</th><th style={cell}>Used</th><th style={cell}>Left</th></tr></thead>
            <tbody>
              {todayRows.map(r => (
                <tr key={r.user_id}>
                  <td style={cell} title={r.user_id}>{r.user_id.slice(0, 8)}…</td>
                  <td style={cell}>{r.count}</td>
                  <td style={cell}>{Math.max(0, LIMIT - r.count)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2>Last 7 days</h2>
      {days.length === 0 ? <p>No AI use in the last 7 days.</p> : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr><th style={cell}>Date</th><th style={cell}>Uses</th><th style={cell}>Users</th></tr></thead>
            <tbody>
              {days.map(x => (
                <tr key={x.d}><td style={cell}>{x.d}</td><td style={cell}>{x.uses}</td><td style={cell}>{x.users}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}