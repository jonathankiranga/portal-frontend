import React, { useEffect, useMemo, useState } from 'react';
import {
  getParents, updateParentContact, getParentDemoAccess,
  grantParentDemoAccess, revokeParentDemoAccess
} from '../utils/api.js';

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
}

export default function ParentsContactsPage() {
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedParent, setSelectedParent] = useState(null);
  const [accessData, setAccessData] = useState({ schools: [], grants: [] });
  const [accessLoading, setAccessLoading] = useState(false);
  const [schoolId, setSchoolId] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [emailParent, setEmailParent] = useState(null);
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState('');

  async function loadParents() {
    setLoading(true);
    setError('');
    try { setParents(await getParents()); }
    catch (err) { setError(err.response?.data?.error || err.message || 'Unable to load parents.'); }
    finally { setLoading(false); }
  }

  useEffect(() => { loadParents(); }, []);

  const filteredParents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return parents;
    return parents.filter(parent =>
      [parent.parent_name, parent.account_name, parent.parent_phone, parent.email,
       parent.student_names, parent.school_names]
        .some(value => String(value || '').toLowerCase().includes(q))
    );
  }, [parents, search]);

  async function openExemption(parent) {
    setSelectedParent(parent);
    setAccessData({ schools: [], grants: [] });
    setSchoolId('');
    setReason('');
    setNotice('');
    setAccessLoading(true);
    try {
      const result = await getParentDemoAccess(parent.parent_account_id);
      setAccessData({ schools: result.schools || [], grants: result.grants || [] });
      if (result.schools?.length) setSchoolId(String(result.schools[0].school_id));
    } catch (err) {
      setNotice(err.response?.data?.error || err.message || 'Unable to load exemption details.');
    } finally { setAccessLoading(false); }
  }

  async function submitExemption(event) {
    event.preventDefault();
    if (!selectedParent || !schoolId || reason.trim().length < 3) return;
    setSaving(true);
    setNotice('');
    try {
      await grantParentDemoAccess(selectedParent.parent_account_id, schoolId, reason.trim());
      const refreshed = await getParentDemoAccess(selectedParent.parent_account_id);
      setAccessData({ schools: refreshed.schools || [], grants: refreshed.grants || [] });
      setReason('');
      setNotice('One-hour Parent Portal exemption granted.');
    } catch (err) {
      setNotice(err.response?.data?.error || err.message || 'Unable to grant exemption.');
    } finally { setSaving(false); }
  }

  async function revokeGrant(grantId) {
    if (!selectedParent || !window.confirm('Revoke this parent exemption now?')) return;
    setSaving(true);
    setNotice('');
    try {
      await revokeParentDemoAccess(selectedParent.parent_account_id, grantId);
      const refreshed = await getParentDemoAccess(selectedParent.parent_account_id);
      setAccessData({ schools: refreshed.schools || [], grants: refreshed.grants || [] });
      setNotice('Exemption revoked.');
    } catch (err) {
      setNotice(err.response?.data?.error || err.message || 'Unable to revoke exemption.');
    } finally { setSaving(false); }
  }

  function openEmailEditor(parent) {
    setEmailParent(parent);
    setEmail(parent.email || '');
    setNotice('');
  }

  async function saveEmail(event) {
    event.preventDefault();
    if (!emailParent) return;
    setSaving(true);
    setNotice('');
    try {
      const result = await updateParentContact(emailParent.parent_account_id, email.trim());
      setParents(current => current.map(parent =>
        parent.parent_account_id === emailParent.parent_account_id
          ? { ...parent, email: result.email || null, contact_email: result.email || null }
          : parent
      ));
      setEmailParent(null);
      setNotice(result.message || 'Parent contact updated.');
    } catch (err) {
      setNotice(err.response?.data?.error || err.message || 'Unable to update parent email.');
    } finally { setSaving(false); }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div>
          <h1 className="text-xl font-bold">Parents &amp; Contacts</h1>
          <p className="text-sm mt-1 text-gray-500">Manage registered parent contact details and temporary Parent Portal subscription exemptions.</p>
        </div>
        <button onClick={loadParents} className="btn-secondary" disabled={loading}>Refresh</button>
      </div>
      {notice && !selectedParent && <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">{notice}</div>}
      {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b">
          <div className="font-semibold">{filteredParents.length} parent{filteredParents.length === 1 ? '' : 's'}</div>
          <input value={search} onChange={event => setSearch(event.target.value)}
            placeholder="Search parent, phone, email, child or school"
            className="border rounded-lg px-3 py-2 text-sm w-full sm:w-96" />
        </div>
        <div className="overflow-x-auto">
          <table className="data-table min-w-full">
            <thead><tr><th>Parent</th><th>Phone</th><th>Email</th><th>Children</th><th>Schools</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan="6" className="text-center py-8 text-gray-500">Loading parents…</td></tr> :
               filteredParents.length === 0 ? <tr><td colSpan="6" className="text-center py-8 text-gray-500">No registered parents found.</td></tr> :
               filteredParents.map(parent => (
                <tr key={parent.parent_account_id}>
                  <td className="font-medium">{parent.parent_name || parent.account_name || 'Parent'}</td>
                  <td className="font-mono text-xs">{parent.parent_phone || '—'}</td>
                  <td>{parent.email || '—'}{parent.email && !parent.email_verified_at ? <div className="text-xs text-amber-700">Not verified</div> : null}</td>
                  <td>{parent.child_count || 0}{parent.student_names ? <div className="text-xs text-gray-500 max-w-xs">{parent.student_names}</div> : null}</td>
                  <td>{parent.school_names || '—'}</td>
                  <td className="whitespace-nowrap">
                    <button className="btn-add-sm mr-2" onClick={() => openExemption(parent)}>Exempt Parent (1 hour)</button>
                    <button className="btn-secondary text-xs" onClick={() => openEmailEditor(parent)}>Manage Email</button>
                  </td>
                </tr>
               ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedParent && (
        <div className="fixed inset-0 z-[100] bg-black/40 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-5">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div><h2 className="text-lg font-bold">One-hour Parent Portal exemption</h2>
                <p className="text-sm text-gray-500">{selectedParent.parent_name || selectedParent.account_name} · {selectedParent.parent_phone}</p></div>
              <button className="btn-secondary" onClick={() => setSelectedParent(null)}>Close</button>
            </div>
            {notice && <div className="mb-3 rounded-lg bg-blue-50 text-blue-800 px-3 py-2 text-sm">{notice}</div>}
            {accessLoading ? <p className="py-5 text-sm text-gray-500">Loading linked schools and exemption history…</p> : <>
              <form onSubmit={submitExemption} className="border rounded-lg p-4 mb-5 space-y-3">
                <div>
                  <label className="block text-sm font-medium mb-1">School</label>
                  <select className="w-full border rounded-lg px-3 py-2" value={schoolId} onChange={event => setSchoolId(event.target.value)} required>
                    <option value="">Select linked school</option>
                    {accessData.schools.map(school => <option key={school.school_id} value={school.school_id}>{school.school_name}</option>)}
                  </select>
                </div>
                <div><label className="block text-sm font-medium mb-1">Reason</label>
                  <input className="w-full border rounded-lg px-3 py-2" value={reason} onChange={event => setReason(event.target.value)} minLength="3" maxLength="500" placeholder="Reason for the temporary exemption" required />
                </div>
                <p className="text-xs text-gray-500">This grants access for exactly one hour for the selected school. It does not create or modify a payment.</p>
                <button type="submit" className="btn-primary" disabled={saving || !schoolId || reason.trim().length < 3}>{saving ? 'Saving…' : 'Grant 1-hour exemption'}</button>
                {accessData.schools.length === 0 && <p className="text-sm text-amber-700">This parent has no linked students at any school, so an exemption cannot be granted.</p>}
              </form>
              <h3 className="font-semibold mb-2">Exemption history</h3>
              <div className="overflow-x-auto">
                <table className="data-table min-w-full">
                  <thead><tr><th>School</th><th>Granted</th><th>Expires</th><th>Status</th><th></th></tr></thead>
                  <tbody>
                    {accessData.grants.length === 0 ? <tr><td colSpan="5" className="text-sm text-gray-500 py-4 text-center">No exemptions recorded.</td></tr> :
                     accessData.grants.map(grant => (
                      <tr key={grant.demo_access_id}>
                        <td>{grant.school_name}</td><td>{formatDate(grant.starts_at)}</td><td>{formatDate(grant.expires_at)}</td>
                        <td>{grant.revoked_at ? 'Revoked' : Number(grant.active) === 1 ? 'Active' : 'Expired'}</td>
                        <td>{!grant.revoked_at && Number(grant.active) === 1 ? <button className="text-red-700 text-xs underline" disabled={saving} onClick={() => revokeGrant(grant.demo_access_id)}>Revoke</button> : null}</td>
                      </tr>
                     ))}
                  </tbody>
                </table>
              </div>
            </>}
          </div>
        </div>
      )}

      {emailParent && (
        <div className="fixed inset-0 z-[100] bg-black/40 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form onSubmit={saveEmail} className="bg-white rounded-xl shadow-xl w-full max-w-md p-5">
            <h2 className="text-lg font-bold mb-1">Manage Parent Email</h2>
            <p className="text-sm text-gray-500 mb-4">{emailParent.parent_name || emailParent.account_name} · {emailParent.parent_phone}</p>
            <label className="block text-sm font-medium mb-1">Email address</label>
            <input type="email" className="w-full border rounded-lg px-3 py-2 mb-3" value={email} onChange={event => setEmail(event.target.value)} placeholder="parent@example.com" />
            <p className="text-xs text-gray-500 mb-4">Changing the address clears its verification. The parent must verify the new address with an OTP before using it to sign in. Leave blank to remove it.</p>
            <div className="flex justify-end gap-2">
              <button type="button" className="btn-secondary" onClick={() => setEmailParent(null)}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Email'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
