import React, { useEffect, useState } from 'react';
import { getSchools, deleteSchool } from '../utils/api.js';

export default function DestructiveActionsPage() {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const result = await getSchools();
      setSchools(result.schools || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load schools.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function permanentlyDelete(school) {
    const schoolId = String(school.school_id || '');
    const typedId = window.prompt(
      `RESTRICTED ACTION\n\nPermanently delete "${school.school_name}" and all associated data?\n\nType the exact school ID (${schoolId}) to continue.`
    );
    if (typedId === null || typedId.trim() !== schoolId) {
      if (typedId !== null) window.alert('School ID did not match. No deletion was performed.');
      return;
    }
    if (!window.confirm(`FINAL CONFIRMATION\n\nPermanently delete ${school.school_name} (${schoolId}) and ALL associated data? This cannot be undone.`)) return;

    setBusyId(schoolId);
    setError('');
    try {
      await deleteSchool(schoolId);
      setSchools(current => current.filter(item => String(item.school_id) !== schoolId));
      window.alert(`School ${schoolId} was permanently deleted.`);
    } catch (err) {
      setError(err.response?.data?.error || 'School deletion failed.');
    } finally {
      setBusyId('');
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="rounded-lg p-5 mb-6" style={{ border: '1px solid #F3B4B4', borderLeft: '5px solid #B91C1C', backgroundColor: '#FFF7F7' }}>
        <h1 className="text-xl font-bold mb-2" style={{ color: '#991B1B' }}>Restricted administration — Destructive Actions</h1>
        <p className="text-sm" style={{ color: '#7F1D1D' }}>
          This area is intentionally separate from routine school management. Permanent deletion removes the school and its associated data and cannot be undone. Do not use this action for suspension, archiving or temporary access changes.
        </p>
      </div>

      {error && <div className="mb-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FFEBEE', color: '#C62828' }}>{error}</div>}
      {loading ? (
        <p className="text-center py-12" style={{ color: '#888' }}>Loading schools…</p>
      ) : (
        <div className="card overflow-hidden">
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>School</th><th>School ID</th><th>Region</th><th>Restricted action</th></tr></thead>
              <tbody>
                {schools.map(school => {
                  const id = String(school.school_id || '');
                  return (
                    <tr key={id}>
                      <td className="font-medium">{school.school_name}</td>
                      <td className="font-mono text-xs">{id}</td>
                      <td>{school.region || '—'}</td>
                      <td>
                        <button
                          type="button"
                          disabled={Boolean(busyId)}
                          onClick={() => permanentlyDelete(school)}
                          className="btn-danger !w-auto !px-3 !py-2 text-xs"
                        >
                          {busyId === id ? 'Deleting…' : 'Permanently delete…'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {schools.length === 0 && <tr><td colSpan="4" className="text-center py-8" style={{ color: '#999' }}>No schools available.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
