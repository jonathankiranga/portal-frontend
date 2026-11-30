import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStats, getSchools, getSalesReps } from '../utils/api.js';

const money = value => {
  const number = Number(value);
  return Number.isFinite(number) ? number.toLocaleString('en-KE', { maximumFractionDigits: 0 }) : '—';
};

function Metric({ label, value, note, to }) {
  const content = (
    <div className="card p-5 h-full">
      <div className="text-sm mb-2" style={{ color: '#777' }}>{label}</div>
      <div className="text-2xl md:text-3xl font-bold" style={{ color: '#30213D' }}>{value}</div>
      {note && <div className="text-xs mt-2" style={{ color: '#999' }}>{note}</div>}
    </div>
  );
  return to ? <Link to={to} className="block hover:shadow-card-hover transition-shadow">{content}</Link> : content;
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [schools, setSchools] = useState([]);
  const [repCount, setRepCount] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [summary, schoolData, repData] = await Promise.all([
        getStats(), getSchools(), getSalesReps()
      ]);
      setStats(summary);
      setSchools(schoolData.schools || []);
      setRepCount((repData.sales_reps || []).length);
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to load the administration overview. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const recentSchools = [...schools]
    .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
    .slice(0, 6);
  const unassigned = schools.filter(s => !s.sales_rep_id).length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 md:py-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: '#7B4F9B' }}>Administration</p>
          <h1 className="text-2xl font-bold" style={{ color: '#30213D' }}>Dashboard</h1>
          <p className="text-sm mt-1" style={{ color: '#777' }}>Monitor school onboarding, users and premium collections.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/sales-reps" className="btn-secondary !w-auto px-4 py-2.5">Manage Sales Reps</Link>
          <Link to="/schools/setup" className="btn-primary !w-auto px-5 py-2.5">+ Set Up School</Link>
        </div>
      </div>

      {error && (
        <div className="mb-5 p-3 rounded-lg text-sm flex items-center justify-between gap-3" style={{ backgroundColor: '#FFEBEE', color: '#C62828' }}>
          <span>{error}</span>
          <button onClick={load} className="font-semibold underline">Retry</button>
        </div>
      )}

      {loading ? (
        <div className="card p-10 text-center text-sm" style={{ color: '#888' }}>Loading administration data…</div>
      ) : stats ? (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-7">
            <Metric label="Registered schools" value={money(stats.schools)} note="All schools in the system" to="/schools" />
            <Metric label="Teachers & headteachers" value={money(stats.teachers)} note="Registered school staff" />
            <Metric label="Learners" value={money(stats.students)} note="Registered students" />
            <Metric label="Sales representatives" value={money(repCount)} note={unassigned ? `${unassigned} schools unassigned` : 'All schools assigned'} to="/sales-reps" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4 mb-7">
            <Metric label="Premium parents" value={money(stats.premium_parents)} note="Currently active premium accounts" to="/premium" />
            <Metric label="Premium subscriptions" value={money(stats.premium_subscriptions)} note="Paid subscription transactions" to="/revenue" />
            <Metric label="Premium revenue" value={`KSh ${money(stats.revenue)}`} note="Total confirmed premium collections" to="/revenue" />
          </div>

          <div className="grid lg:grid-cols-3 gap-4 mb-7">
            <section className="card p-5 lg:col-span-2">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-semibold" style={{ color: '#30213D' }}>Recently added schools</h2>
                  <p className="text-xs mt-1" style={{ color: '#888' }}>Latest school registrations</p>
                </div>
                <Link to="/schools" className="text-sm font-semibold whitespace-nowrap" style={{ color: '#7B4F9B' }}>View all</Link>
              </div>
              {recentSchools.length ? (
                <div className="divide-y">
                  {recentSchools.map(school => (
                    <div key={school.school_id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-medium text-sm truncate">{school.school_name}</div>
                        <div className="text-xs mt-1" style={{ color: '#888' }}>{school.region || 'Region not set'} · {school.school_id}</div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        {!school.sales_rep_id && <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: '#FFF4E5', color: '#9A5B00' }}>Unassigned</span>}
                        <Link to={`/schools/${school.school_id}`} className="text-sm font-semibold" style={{ color: '#7B4F9B' }}>Open</Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center">
                  <p className="text-sm mb-3" style={{ color: '#888' }}>No schools have been registered yet.</p>
                  <Link to="/schools/setup" className="btn-primary !w-auto inline-flex px-4 py-2">Set Up First School</Link>
                </div>
              )}
            </section>

            <section className="card p-5">
              <h2 className="font-semibold mb-1" style={{ color: '#30213D' }}>Onboarding checks</h2>
              <p className="text-xs mb-4" style={{ color: '#888' }}>Items that may need attention</p>
              <div className="py-3 border-b flex justify-between items-center gap-3">
                <span className="text-sm">Schools without a sales rep</span>
                <strong className="text-lg" style={{ color: unassigned ? '#9A5B00' : '#2E7D32' }}>{unassigned}</strong>
              </div>
              <div className="py-3 border-b flex justify-between items-center gap-3">
                <span className="text-sm">Sales representatives</span>
                <strong className="text-lg">{repCount}</strong>
              </div>
              <div className="pt-4">
                <Link to="/schools" className="text-sm font-semibold" style={{ color: '#7B4F9B' }}>Review school assignments →</Link>
              </div>
            </section>
          </div>

          <section>
            <h2 className="font-semibold mb-3" style={{ color: '#30213D' }}>Quick access</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { to: '/schools/setup', title: 'Set up a school', detail: 'Register a school and its headteacher.' },
                { to: '/schools', title: 'Manage schools', detail: 'Open school records and configuration.' },
                { to: '/sales-reps', title: 'Sales representatives', detail: 'Create representatives and manage assignments.' },
                { to: '/revenue', title: 'Revenue', detail: 'Review premium payment collections.' }
              ].map(item => (
                <Link key={item.to} to={item.to} className="card p-4 hover:shadow-card-hover transition-shadow">
                  <div className="font-semibold text-sm mb-1">{item.title}</div>
                  <p className="text-xs leading-5" style={{ color: '#888' }}>{item.detail}</p>
                </Link>
              ))}
            </div>
          </section>
        </>
      ) : (
        <div className="card p-8 text-center text-sm" style={{ color: '#888' }}>No dashboard data is available.</div>
      )}
    </div>
  );
}
