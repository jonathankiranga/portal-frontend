import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  getSchoolDetails, getSalesReps, updateSchoolSalesRep,
  getSchoolMpesa, updateSchoolMpesa,
  addClass, updateClass, deleteClass,
  addLearningArea, updateLearningArea, deleteLearningArea,
  addStrand, updateStrand, deleteStrand,
  addSubStrand, updateSubStrand, deleteSubStrand,
  addTeacher, updateTeacher, deleteTeacher, getSchoolTeachers,
  seedSchoolStructure
} from '../utils/api.js';

function EditableName({ value, onSave, onCancel, placeholder }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value);
  if (!editing) {
    return (
      <button onClick={() => { setVal(value); setEditing(true); }} className="hover:underline" style={{ color: 'inherit' }}>
        {value || placeholder}
      </button>
    );
  }
  return (
    <span className="inline-flex items-center gap-1">
      <input autoFocus value={val} onChange={e => setVal(e.target.value)} className="input-field !py-1 !w-40" />
      <button type="button" onClick={() => { onSave(val); setEditing(false); }} className="btn-primary !w-auto !px-2 !py-1 text-xs">Save</button>
      <button type="button" onClick={() => { setEditing(false); onCancel && onCancel(); }} className="btn-secondary !w-auto !px-2 !py-1 text-xs">X</button>
    </span>
  );
}

export default function SchoolDetailPage() {
  const { schoolId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [year, setYear] = useState(new Date().getFullYear());
  const [error, setError] = useState('');
  const [flash, setFlash] = useState('');
  const [loading, setLoading] = useState(true);
  const [seedYear, setSeedYear] = useState(new Date().getFullYear());
  const [seeding, setSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState(null);
  const [seedError, setSeedError] = useState('');
  const [salesReps, setSalesReps] = useState([]);
  const [selectedRepId, setSelectedRepId] = useState('');
  const [savingRep, setSavingRep] = useState(false);
  const [repLoadError, setRepLoadError] = useState('');

  const [newAreas, setNewAreas] = useState({});
  const [expandedArea, setExpandedArea] = useState(null);
  const [newStrand, setNewStrand] = useState({});
  const [newStrandTerm, setNewStrandTerm] = useState({});
  const [newSubStrand, setNewSubStrand] = useState({});
  const [newTeacher, setNewTeacher] = useState({ full_name: '', phone: '', email: '', role: 'teacher' });
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [schoolTeachers, setSchoolTeachers] = useState([]);
  const [showArchivedTeachers, setShowArchivedTeachers] = useState(false);

  // M-Pesa integration state
  const [mpesaExpanded, setMpesaExpanded] = useState(false);
  const [mpesa, setMpesa] = useState(null);
  const [mpesaForm, setMpesaForm] = useState(null);   // editable copy
  const [mpesaError, setMpesaError] = useState('');
  const [revealSecret, setRevealSecret] = useState({ mpesa_consumer_secret: false, mpesa_passkey: false });
  const [copiedKey, setCopiedKey] = useState('');

  async function loadMpesa() {
    setMpesaError('');
    try {
      const d = await getSchoolMpesa(schoolId);
      setMpesa(d);
      setMpesaForm({
        mpesa_environment: d.mpesa_environment || 'sandbox',
        mpesa_paybill: d.mpesa_paybill || '',
        mpesa_consumer_key: d.mpesa_consumer_key || '',
        mpesa_consumer_secret: d.mpesa_consumer_secret || '',
        mpesa_passkey: d.mpesa_passkey || ''
      });
    } catch (err) {
      setMpesa(null);
      const detail = err.response?.data?.error
        || (err.response ? `Server error ${err.response.status}` : null)
        || (err.code === 'ECONNABORTED' ? 'Request timed out' : null)
        || err.message
        || 'Failed to load M-Pesa settings';
      setMpesaError(detail);
    }
  }

  useEffect(() => { loadMpesa(); }, [schoolId]);

  const mpesaDirty = mpesa && mpesaForm && (
    ['mpesa_environment', 'mpesa_paybill', 'mpesa_consumer_key', 'mpesa_consumer_secret', 'mpesa_passkey']
      .some(f => (mpesaForm[f] || '') !== ((f === 'mpesa_environment' ? (mpesa.mpesa_environment || 'sandbox') : (mpesa[f] || ''))))
  );

  async function saveMpesa() {
    const body = {};
    for (const f of ['mpesa_environment', 'mpesa_paybill', 'mpesa_consumer_key', 'mpesa_consumer_secret', 'mpesa_passkey']) {
      if ((mpesaForm[f] || '') !== (f === 'mpesa_environment' ? (mpesa.mpesa_environment || 'sandbox') : (mpesa[f] || ''))) body[f] = mpesaForm[f];
    }
    await updateSchoolMpesa(schoolId, body);
    await loadMpesa();
  }

  async function copyValue(key, value) {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = value; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); document.body.removeChild(ta);
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(k => (k === key ? '' : k)), 1500);
  }

  useEffect(() => { load(); }, [schoolId, year]);

  useEffect(() => {
    getSalesReps()
      .then(result => setSalesReps(result.sales_reps || []))
      .catch(err => setRepLoadError(err.response?.data?.error || 'Could not load sales representatives.'));
  }, []);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [d, staff] = await Promise.all([
        getSchoolDetails(schoolId, year),
        getSchoolTeachers(schoolId, true)
      ]);
      setData(d);
      setSchoolTeachers(staff);
      setSelectedRepId(d.school?.sales_rep_id || '');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load school');
    }
    setLoading(false);
  }

  async function run(fn, successMsg) {
    setError('');
    setFlash('');
    try {
      const result = await fn();
      setFlash(typeof result === 'string' && result ? result : successMsg);
      await load();
    } catch (err) {
      const msg = err.response?.data?.error
        || (err.response ? `Server error ${err.response.status}: ${err.response.statusText}` : null)
        || err.message
        || 'Action failed';
      setError(msg);
      console.error('[Admin action failed]', err.response?.status, err.response?.data, err.message);
    }
  }

  async function handleSeedStructure() {
    setSeeding(true);
    setSeedResult(null);
    setSeedError('');
    try {
      const result = await seedSchoolStructure(schoolId, seedYear);
      setSeedResult(result);
      await load();
    } catch (err) {
      setSeedError(err.response?.data?.error || 'Seed failed');
    }
    setSeeding(false);
  }

  if (loading) return <div className="text-center py-16" style={{ color: '#888' }}>Loading…</div>;

  if (!data) return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="p-4 rounded-lg text-sm" style={{ backgroundColor: '#FFEBEE', color: '#C62828' }}>{error}</div>
      <Link to="/schools" className="btn-secondary mt-4 inline-block">← Back</Link>
    </div>
  );

  const { school, classes, learning_areas, strands = [], sub_strands = [], students, payment_summary } = data;
  const teachers = schoolTeachers;
  const activeTeachers = teachers.filter(t => Number(t.active) === 1);
  const archivedTeachers = teachers.filter(t => Number(t.active) !== 1);
  const levels = [...new Set(learning_areas.map(a => a.level_name))];
  const strandsByArea = {};
  strands.forEach(s => { (strandsByArea[s.area_id] = strandsByArea[s.area_id] || []).push(s); });
  const subStrandsByStrand = {};
  sub_strands.forEach(s => { (subStrandsByStrand[s.strand_id] = subStrandsByStrand[s.strand_id] || []).push(s); });

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <Link to="/schools" className="text-sm" style={{ color: '#7B4F9B' }}>← All schools</Link>
          <h1 className="text-xl font-bold mt-1">{school.school_name}</h1>
          <p className="text-sm" style={{ color: '#888' }}>
            {school.school_id} · {school.region || '—'} · {students} active students · {classes.length} classes · {activeTeachers.length} active teachers
          </p>
        </div>

      </div>

      {error && <div className="mb-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FFEBEE', color: '#C62828' }}>{error}</div>}
      {flash && <div className="mb-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#E8F5E9', color: '#2E7D32' }}>{flash}</div>}

      <div className="card p-4 mb-5">
        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
          <div className="flex-1">
            <label className="block text-sm font-semibold mb-1">Assigned sales representative</label>
            <select value={selectedRepId} onChange={e => setSelectedRepId(e.target.value)} className="input-field" disabled={!salesReps.length}>
              <option value="">Select a sales representative</option>
              {salesReps.map(rep => <option key={rep.rep_id} value={rep.rep_id}>{rep.full_name}</option>)}
            </select>
            {repLoadError && <p className="text-xs mt-1" style={{ color: '#C62828' }}>{repLoadError}</p>}
            {!repLoadError && !salesReps.length && <p className="text-xs mt-1" style={{ color: '#888' }}>No sales representatives available. Create one in Sales Reps first.</p>}
          </div>
          <button
            type="button"
            disabled={!selectedRepId || savingRep || selectedRepId === (school.sales_rep_id || '')}
            onClick={async () => {
              setSavingRep(true);
              try {
                await updateSchoolSalesRep(schoolId, selectedRepId);
                setFlash('Sales representative assignment updated.');
                await load();
              } catch (err) {
                setError(err.response?.data?.error || 'Failed to update sales representative.');
              } finally {
                setSavingRep(false);
              }
            }}
            className="btn-primary !w-auto px-5"
          >{savingRep ? 'Saving…' : 'Save Assignment'}</button>
          <Link to="/sales-reps" className="btn-secondary !w-auto px-4">Manage Reps</Link>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <label className="text-sm" style={{ color: '#555' }}>Academic year</label>
        <select value={year} onChange={e => setYear(parseInt(e.target.value))} className="input-field !w-36 !py-2">
          {[2026, 2027, 2025].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {/* ── Seed Structure ────────────────────────────────────────────── */}
      <div className="card p-5 mb-8" style={{ borderLeft: '4px solid #7B4F9B' }}>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h3 className="font-semibold mb-1">🌱 Seed Basic Structure</h3>
            <p className="text-sm mb-3" style={{ color: '#666' }}>
              Populates <strong>CBC learning areas, strands and sub-strands</strong> (per class level),
              school terms, performance rubric, default fee structures, and CAT exam sessions —
              all based on the classes already added to this school.
              Safe to re-run: existing items are skipped, nothing is overwritten.
              Students, teachers and headteacher are <em>not</em> affected.
            </p>

            {/* What gets seeded — visual checklist */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
              {[
                ['📚', 'Subjects per grade',      'PP1–PP9 CBC curriculum'],
                ['🔬', 'Strands & sub-strands',    'Curriculum structure used for CAT results'],
                ['📅', 'School terms',             'Term 1–3 dates for the year'],
                ['🏆', 'Performance rubric',       'EE / ME / AE / BE levels'],
                ['💰', 'Fee structures',           'Tuition + Activity + Lunch'],
                ['🗂️', 'CAT sessions',             'CAT 1, CAT 2, End Term × 3 terms'],
              ].map(([icon, title, desc]) => (
                <div key={title} className="flex items-start gap-2 p-3 rounded-lg" style={{ backgroundColor: '#F7F4F9' }}>
                  <span style={{ fontSize: 18, flexShrink: 0 }}>{icon}</span>
                  <div>
                    <div className="text-xs font-semibold" style={{ color: '#333' }}>{title}</div>
                    <div className="text-xs" style={{ color: '#888' }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: '#555' }}>Academic year to seed</label>
            <select value={seedYear} onChange={e => setSeedYear(parseInt(e.target.value))} className="input-field !w-36 !py-2">
              {[new Date().getFullYear(), new Date().getFullYear() + 1, new Date().getFullYear() - 1].map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <button
            onClick={handleSeedStructure}
            disabled={seeding}
            className="btn-primary !w-auto px-6"
            style={{ backgroundColor: '#7B4F9B' }}
          >
            {seeding ? 'Seeding…' : '🌱 Seed Structure'}
          </button>
        </div>

        {seedError && (
          <div className="mt-3 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FFEBEE', color: '#C62828' }}>
            {seedError}
          </div>
        )}

        {seedResult && (
          <div className="mt-3 p-4 rounded-lg text-sm" style={{ backgroundColor: '#E8F5E9', color: '#1B5E20' }}>
            <p className="font-semibold mb-2">✓ Seeded {seedResult.school_name} for {seedResult.year}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                ['Learning areas added', seedResult.summary.learning_areas.areas_added],
                ['Learning areas skipped', seedResult.summary.learning_areas.skipped],
                ['Strands added', seedResult.summary.strands.strands_added],
                ['Sub-strands added', seedResult.summary.strands.sub_strands_added],
                ['Strands without catalogue', seedResult.summary.strands.no_catalog],
                ['Terms added',       seedResult.summary.terms.terms_added],
                ['Rubric added',      seedResult.summary.rubric.rubric_added],
                ['Default fee seeding', seedResult.summary.fee_structures.skipped ? 'Skipped' : seedResult.summary.fee_structures.fees_added],
                ['Sessions added',    seedResult.summary.exam_sessions.sessions_added],
                ['Sessions skipped',  seedResult.summary.exam_sessions.skipped],
              ].map(([label, val]) => (
                <div key={label} className="flex items-center justify-between px-2 py-1 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.6)' }}>
                  <span style={{ color: '#444' }}>{label}</span>
                  <strong>{val}</strong>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Who paid premium */}
      <h2 className="font-semibold mb-1">Parents — who paid premium</h2>
      <p className="text-sm mb-3" style={{ color: '#888' }}>Premium subscription revenue ({year}) — per active parent at this school, not school fees</p>
      <div className="card overflow-hidden mb-8">
        <div className="flex gap-4 px-5 py-3 text-sm" style={{ backgroundColor: '#FAFAFA', borderBottom: '1px solid #EEE' }}>
          <span style={{ color: '#2E7D32' }}><b>{payment_summary.paid_parents}</b> premium</span>
          <span style={{ color: '#C62828' }}><b>{payment_summary.total_parents - payment_summary.paid_parents}</b> not premium</span>
          <span style={{ color: '#888' }}><b>{payment_summary.total_parents}</b> total</span>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Parent</th>
                <th>Phone</th>
                <th>Children</th>
                <th>Premium</th>
                <th>Premium till</th>
              </tr>
            </thead>
            <tbody>
              {payment_summary.parents.map(p => (
                <tr key={p.parent_phone}>
                  <td className="font-medium">{p.parent_name}</td>
                  <td className="font-mono text-xs">{p.parent_phone}</td>
                  <td>{p.child_count}</td>
                  <td>
                    {p.premium
                      ? <span className="badge-paid">Premium {p.paid_terms && p.paid_terms.length ? `· ${p.paid_terms.join(', ')}` : ''}</span>
                      : <span className="badge-unpaid">Not premium {p.amount_due > 0 ? `· KSh ${Number(p.amount_due).toLocaleString()}` : ''}</span>}
                  </td>
                  <td className="text-xs" style={{ color: '#888' }}>
                    {p.premium_expires_at ? new Date(p.premium_expires_at).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
              {payment_summary.parents.length === 0 && (
                <tr><td colSpan="5" className="text-center py-6" style={{ color: '#999' }}>No parents linked yet — students must be imported first.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* M-Pesa Integration — collapsible to keep the school details page compact */}
      <div className="card p-5 mb-8">
        <button
          type="button"
          onClick={() => setMpesaExpanded(expanded => !expanded)}
          aria-expanded={mpesaExpanded}
          aria-controls="school-mpesa-integration-panel"
          className="w-full flex items-center justify-between gap-3 text-left"
        >
          <div className="min-w-0">
            <h3 className="font-semibold">M-Pesa Integration</h3>
            <p className="text-xs mt-1" style={{ color: '#888' }}>
              Per-school Daraja credentials, paybill and callback URLs
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {mpesa?.readiness && (
              <span className="text-xs px-2 py-1 rounded-full" style={{
                backgroundColor: mpesa.readiness.production_ready ? '#E8F5E9' : mpesa.readiness.complete ? '#FFF8E1' : '#FFEBEE',
                color: mpesa.readiness.production_ready ? '#2E7D32' : mpesa.readiness.complete ? '#B26A00' : '#C62828'
              }}>
                {mpesa.readiness.production_ready ? '● Production ready'
                  : mpesa.readiness.complete ? '● Sandbox mode'
                  : '● Setup incomplete'}
              </span>
            )}
            <span aria-hidden="true" className="text-lg" style={{ color: '#7B4F9B' }}>{mpesaExpanded ? '−' : '+'}</span>
            <span className="text-xs font-medium" style={{ color: '#7B4F9B' }}>{mpesaExpanded ? 'Hide' : 'Show'}</span>
          </div>
        </button>

        {mpesaExpanded && (
          <div id="school-mpesa-integration-panel" className="mt-4 pt-4" style={{ borderTop: '1px solid #EEE' }}>
            <p className="text-sm mb-4" style={{ color: '#888' }}>
              Payments for this school are collected to its own paybill using these keys.
            </p>

            {mpesaError ? (
          <div className="p-3 rounded-lg text-sm flex items-center justify-between gap-3" style={{ backgroundColor: '#FFEBEE', color: '#C62828' }}>
            <span>{mpesaError}</span>
            <button onClick={loadMpesa} className="btn-secondary !py-1.5 !px-3 text-xs shrink-0">Retry</button>
          </div>
        ) : mpesa && mpesaForm ? (
          <>
            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: '#555' }}>Environment</label>
                <select value={mpesaForm.mpesa_environment} onChange={e => setMpesaForm({ ...mpesaForm, mpesa_environment: e.target.value })} className="input-field">
                  <option value="sandbox">Sandbox (test)</option>
                  <option value="production">Production (live money)</option>
                </select>
                <p className="text-xs mt-1" style={{ color: '#999' }}>Switching to production affects live payment collection.</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: '#555' }}>Paybill / Shortcode</label>
                <input value={mpesaForm.mpesa_paybill} onChange={e => setMpesaForm({ ...mpesaForm, mpesa_paybill: e.target.value.replace(/[^0-9]/g, '') })} className="input-field font-mono" placeholder="e.g. 123456" />
              </div>
            </div>

            {[
              { key: 'mpesa_consumer_key', label: 'Consumer Key', secret: false },
              { key: 'mpesa_consumer_secret', label: 'Consumer Secret', secret: true },
              { key: 'mpesa_passkey', label: 'Passkey', secret: true }
            ].map(f => (
              <div key={f.key} className="mb-4">
                <label className="block text-sm font-medium mb-1" style={{ color: '#555' }}>{f.label}</label>
                <div className="flex gap-2">
                  <input
                    type={f.secret && !revealSecret[f.key] ? 'password' : 'text'}
                    value={mpesaForm[f.key]}
                    onChange={e => setMpesaForm({ ...mpesaForm, [f.key]: e.target.value })}
                    className="input-field font-mono flex-1"
                    autoComplete="off"
                  />
                  {f.secret && (
                    <button type="button" onClick={() => setRevealSecret(s => ({ ...s, [f.key]: !s[f.key] }))} className="btn-secondary !px-3" title={revealSecret[f.key] ? 'Hide' : 'Show'}>
                      {revealSecret[f.key] ? 'Hide' : 'Show'}
                    </button>
                  )}
                  <button type="button" onClick={() => copyValue(f.key, mpesaForm[f.key])} disabled={!mpesaForm[f.key]} className="btn-secondary !px-3" title="Copy">
                    {copiedKey === f.key ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            ))}

            <button
              onClick={() => run(saveMpesa, 'M-Pesa settings saved')}
              disabled={!mpesaDirty}
              className={mpesaDirty ? 'btn-primary' : 'btn-secondary'}
              style={mpesaDirty ? { backgroundColor: '#2E7D32', color: '#fff' } : {}}
            >
              {mpesaDirty ? 'Save changes' : 'Saved'}
            </button>

            <div className="mt-6 pt-4" style={{ borderTop: '1px solid #EEE' }}>
              <h4 className="font-semibold mb-1 text-sm">Callback & notification URLs</h4>
              <p className="text-xs mb-3" style={{ color: '#888' }}>
                Register the public URLs in the Safaricom Daraja portal for this paybill. The secret URLs are used internally by STK push — never share them.
              </p>
              {[
                { group: 'public', title: 'Public — register in Daraja (C2B)', rows: [['validation', 'Validation URL'], ['confirmation', 'Confirmation URL'], ['stk', 'STK Push callback']] },
                { group: 'secret', title: 'Secret — internal STK result callbacks', rows: [['validation', 'Validation (secret)'], ['confirmation', 'Confirmation (secret)'], ['stk', 'STK result (secret)']] }
              ].map(g => (
                <div key={g.group} className="mb-4">
                  <div className="text-xs font-semibold mb-2" style={{ color: g.group === 'secret' ? '#C62828' : '#7B4F9B' }}>{g.title}</div>
                  {g.rows.map(([k, label]) => (
                    <div key={k} className="flex items-center gap-2 mb-1.5">
                      <span className="text-xs w-40 shrink-0" style={{ color: '#888' }}>{label}</span>
                      <code className="text-xs flex-1 truncate px-2 py-1 rounded font-mono" style={{ backgroundColor: '#F5F5F5', color: '#444' }}>{mpesa.urls[g.group][k]}</code>
                      <button type="button" onClick={() => copyValue(`${g.group}.${k}`, mpesa.urls[g.group][k])} className="btn-secondary !px-2 !py-1 text-xs shrink-0">
                        {copiedKey === `${g.group}.${k}` ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-sm py-4" style={{ color: '#999' }}>Loading M-Pesa settings…</div>
            )}
          </div>
        )}
      </div>

      {/* Classes CRUD */}
      <div className="card p-5 mb-8">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold">Classes ({classes.length})</h3>
          <span className="text-xs" style={{ color: '#999' }}>Click a class name to rename · Delete removes its students & data</span>
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          {classes.map(c => (
            <span key={c.class_id} className="inline-flex items-center gap-2 badge-purple !px-3 !py-1.5">
              <EditableName value={c.class_name} onSave={name => name.trim() && run(() => updateClass(c.class_id, { class_name: name.trim() }), 'Class renamed')} />
              <button onClick={() => run(() => deleteClass(c.class_id), 'Class deleted')} className="text-xs font-bold" style={{ color: '#C62828' }} title="Delete class">×</button>
            </span>
          ))}
          {classes.length === 0 && <span style={{ color: '#999' }}>No classes</span>}
        </div>
        <form onSubmit={e => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const className = fd.get('class_name').trim();
          const levelName = fd.get('level_name').trim();
          if (className) run(() => addClass(schoolId, {
            class_name: className,
            level_name: levelName || className,
            academic_year: year
          }), 'Class added').then(() => e.target.reset());
        }} className="flex flex-wrap gap-2 items-end">
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: '#555' }}>Class name</label>
            <input name="class_name" className="input-field !w-44" placeholder="e.g. Grade 7 East" required />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: '#555' }}>Grade level</label>
            <select name="level_name" className="input-field !w-36">
              {['PP1','PP2','Grade 1','Grade 2','Grade 3','Grade 4','Grade 5','Grade 6','Grade 7','Grade 8','Grade 9'].map(l => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-secondary">+ Add class</button>
        </form>
      </div>

      {/* Learning areas and the same strand hierarchy used by teacher assessments */}
      <h2 className="font-semibold mb-1">Learning areas ({learning_areas.length})</h2>
      <p className="text-sm mb-3" style={{ color: '#888' }}>
        Curriculum structure used by CAT results and academic reports: learning area → strand → sub-strand.
        Manage this hierarchy here; teacher assessment screens continue using the same records.
      </p>
      <div className="grid md:grid-cols-2 gap-4 mb-8">
        {levels.map(level => (
          <div key={level} className="card p-5">
            <div className="flex items-center justify-between mb-2">
              <div className="font-semibold" style={{ color: '#7B4F9B' }}>{level || 'General'}</div>
              <span className="text-xs" style={{ color: '#999' }}>{learning_areas.filter(a => a.level_name === level).length} areas</span>
            </div>
            <div className="space-y-2 mb-3">
              {learning_areas.filter(a => a.level_name === level).map(a => (
                <div key={a.area_id} className="rounded-lg p-2" style={{ backgroundColor: '#F7F4F9' }}>
                  <div className="flex items-center justify-between gap-2">
                    <EditableName value={a.area_name} onSave={name => name.trim() && run(() => updateLearningArea(a.area_id, { area_name: name.trim() }), 'Learning area renamed')} />
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => setExpandedArea(expandedArea === a.area_id ? null : a.area_id)} className="btn-secondary !py-1 !px-2 text-xs">
                        {expandedArea === a.area_id ? 'Hide strands' : `Strands (${(strandsByArea[a.area_id] || []).length})`}
                      </button>
                      <button onClick={() => run(() => deleteLearningArea(a.area_id), 'Learning area deleted')} className="btn-secondary !py-1 !px-2 text-xs" style={{ color: '#C62828' }}>×</button>
                    </div>
                  </div>
                  {expandedArea === a.area_id && (
                    <div className="mt-2 pl-2 space-y-2">
                      {(strandsByArea[a.area_id] || []).map(st => (
                        <div key={st.strand_id} className="rounded border p-2" style={{ backgroundColor: '#fff', borderColor: '#E6E0EB' }}>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <EditableName value={st.strand_name} onSave={name => name.trim() && run(() => updateStrand(st.strand_id, { strand_name: name.trim() }), 'Strand renamed')} />
                            <div className="flex items-center gap-1">
                              <span className="text-xs" style={{ color: '#888' }}>{st.term || '—'}</span>
                              <button type="button" onClick={() => run(() => deleteStrand(st.strand_id), 'Strand deleted')} className="text-xs font-bold" style={{ color: '#C62828' }}>×</button>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {(subStrandsByStrand[st.strand_id] || []).map(ss => (
                              <span key={ss.sub_strand_id} className="inline-flex items-center gap-1 badge" style={{ backgroundColor: '#F7F4F9', color: '#555' }}>
                                <EditableName value={ss.sub_strand_name} onSave={name => name.trim() && run(() => updateSubStrand(ss.sub_strand_id, { sub_strand_name: name.trim() }), 'Sub-strand renamed')} />
                                <button onClick={() => run(() => deleteSubStrand(ss.sub_strand_id), 'Sub-strand deleted')} className="text-xs font-bold" style={{ color: '#C62828' }}>×</button>
                              </span>
                            ))}
                            {!subStrandsByStrand[st.strand_id]?.length && <span className="text-xs" style={{ color: '#999' }}>No sub-strands</span>}
                          </div>
                          <form onSubmit={e => { e.preventDefault(); const name = (newSubStrand[st.strand_id] || '').trim(); if (name) run(() => addSubStrand({ strand_id: st.strand_id, sub_strand_name: name }), 'Sub-strand added').then(() => setNewSubStrand(v => ({ ...v, [st.strand_id]: '' }))); }} className="flex gap-2 mt-2">
                            <input value={newSubStrand[st.strand_id] || ''} onChange={e => setNewSubStrand(v => ({ ...v, [st.strand_id]: e.target.value }))} className="input-field !py-1 !w-48" placeholder="New sub-strand" />
                            <button type="submit" className="btn-secondary !py-1 !px-2 text-xs">+ Add sub-strand</button>
                          </form>
                        </div>
                      ))}
                      {!strandsByArea[a.area_id]?.length && <span className="text-xs" style={{ color: '#999' }}>No strands seeded for this learning area.</span>}
                      <form onSubmit={e => { e.preventDefault(); const name = (newStrand[a.area_id] || '').trim(); if (name) run(() => addStrand({ area_id: a.area_id, strand_name: name, term: newStrandTerm[a.area_id] || 'Term 1' }), 'Strand added').then(() => setNewStrand(v => ({ ...v, [a.area_id]: '' }))); }} className="flex flex-wrap gap-2">
                        <input value={newStrand[a.area_id] || ''} onChange={e => setNewStrand(v => ({ ...v, [a.area_id]: e.target.value }))} className="input-field !py-1 !w-48" placeholder="New strand" />
                        <select value={newStrandTerm[a.area_id] || 'Term 1'} onChange={e => setNewStrandTerm(v => ({ ...v, [a.area_id]: e.target.value }))} className="input-field !py-1 !w-28">
                          <option>Term 1</option><option>Term 2</option><option>Term 3</option>
                        </select>
                        <button type="submit" className="btn-secondary !py-1 !px-2 text-xs">+ Add strand</button>
                      </form>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <form onSubmit={e => { e.preventDefault(); if ((newAreas[level] || '').trim()) run(() => addLearningArea(schoolId, { level_name: level, area_name: newAreas[level].trim() }), 'Learning area added').then(() => setNewAreas(v => ({ ...v, [level]: '' }))); }} className="flex gap-2">
              <input value={newAreas[level] || ''} onChange={e => setNewAreas(v => ({ ...v, [level]: e.target.value }))} className="input-field !py-1.5 !w-56" placeholder={`New learning area for ${level}`} />
              <button type="submit" className="btn-secondary">+ Add area</button>
            </form>
          </div>
        ))}
        {levels.length === 0 && <p style={{ color: '#999' }}>No learning areas yet — add some above.</p>}
      </div>

      {/* Teachers CRUD */}
      <div className="card p-5 mb-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h3 className="font-semibold">Teachers ({activeTeachers.length} active)</h3>
            <p className="text-xs mt-1" style={{ color: '#888' }}>Archived staff are retained for historical records and can be restored without creating a duplicate account.</p>
          </div>
          <button type="button" onClick={() => setShowArchivedTeachers(v => !v)} className="btn-secondary !w-auto !py-2">
            {showArchivedTeachers ? 'Hide archived' : `Show archived (${archivedTeachers.length})`}
          </button>
        </div>
        <div className="table-wrap mb-4">
          <table className="data-table">
            <thead>
              <tr><th>Teacher</th><th>Phone</th><th>Email</th><th>Role</th><th></th></tr>
            </thead>
            <tbody>
              {[...activeTeachers, ...(showArchivedTeachers ? archivedTeachers : [])].map(t => {
                const isEditing = editingTeacher?.teacher_id === t.teacher_id;
                return (
                  <tr key={t.teacher_id} style={Number(t.active) !== 1 ? { backgroundColor: '#FFF8E1' } : undefined}>
                    <td className="font-medium">
                      {isEditing
                        ? <input value={editingTeacher.full_name} onChange={e => setEditingTeacher({ ...editingTeacher, full_name: e.target.value })} className="input-field !py-1" />
                        : <button onClick={() => setEditingTeacher({ teacher_id: t.teacher_id, full_name: t.full_name, phone: t.phone || '', email: t.email || '', role: t.role || 'teacher' })} className="hover:underline">{t.full_name}</button>
                      }
                    </td>
                    <td>
                      {isEditing
                        ? <input value={editingTeacher.phone} onChange={e => setEditingTeacher({ ...editingTeacher, phone: e.target.value })} className="input-field !py-1" placeholder="2547..." />
                        : <span className="font-mono text-xs">{t.phone}</span>}
                    </td>
                    <td>
                      {isEditing
                        ? <input value={editingTeacher.email} onChange={e => setEditingTeacher({ ...editingTeacher, email: e.target.value })} className="input-field !py-1" />
                        : <span className="text-xs">{t.email || '—'}</span>}
                    </td>
                    <td>
                      {isEditing
                        ? <select value={editingTeacher.role} onChange={e => setEditingTeacher({ ...editingTeacher, role: e.target.value })} className="input-field !py-1">
                            <option value="teacher">teacher</option>
                            <option value="head">head</option>
                          </select>
                        : <span className="badge" style={{ backgroundColor: '#F4F0F6', color: '#5C3D76' }}>{t.role}</span>}
                    </td>
                    <td className="text-right whitespace-nowrap">
                      {isEditing ? (
                        <>
                          <button
                            onClick={() => run(() => updateTeacher(editingTeacher.teacher_id, {
                              full_name: editingTeacher.full_name,
                              phone: editingTeacher.phone,
                              email: editingTeacher.email,
                              role: editingTeacher.role
                            }), 'Teacher updated').then(() => setEditingTeacher(null))}
                            className="btn-primary !w-auto !px-3 !py-1 text-xs mr-1"
                          >Save</button>
                          <button onClick={() => setEditingTeacher(null)} className="btn-secondary !w-auto !px-3 !py-1 text-xs">Cancel</button>
                        </>
                      ) : (
                        Number(t.active) === 1 ? (
                          <button onClick={() => {
                            if (window.confirm(`Archive ${t.full_name}? They will no longer be an active teacher, but their historical records will be retained.`)) {
                              run(() => updateTeacher(t.teacher_id, { active: 0 }), 'Teacher archived');
                            }
                          }} className="btn-secondary !w-auto !px-3 !py-1 text-xs" style={{ color: '#C62828' }}>Archive</button>
                        ) : (
                          <button onClick={() => run(() => addTeacher(schoolId, {
                            full_name: t.full_name,
                            phone: t.phone,
                            email: t.email || '',
                            role: t.role || 'teacher'
                          }), 'Teacher restored')} className="btn-primary !w-auto !px-3 !py-1 text-xs">Restore</button>
                        )
                      )}
                    </td>
                  </tr>
                );
              })}
              {activeTeachers.length === 0 && (!showArchivedTeachers || archivedTeachers.length === 0) && <tr><td colSpan="5" className="text-center py-6" style={{ color: '#999' }}>No teachers yet.</td></tr>}
            </tbody>
          </table>
        </div>
        <form
          onSubmit={e => {
            e.preventDefault();
            if (newTeacher.full_name && newTeacher.phone) {
              run(() => addTeacher(schoolId, newTeacher), 'Teacher added')
                .then(() => setNewTeacher({ full_name: '', phone: '', email: '', role: 'teacher' }));
            }
          }}
          className="flex flex-wrap gap-2 items-end"
        >
          <div><label className="block text-xs mb-1" style={{ color: '#555' }}>Name *</label><input required value={newTeacher.full_name} onChange={e => setNewTeacher({ ...newTeacher, full_name: e.target.value })} className="input-field !py-2 !w-48" /></div>
          <div><label className="block text-xs mb-1" style={{ color: '#555' }}>Phone * (2547…)</label><input required value={newTeacher.phone} onChange={e => setNewTeacher({ ...newTeacher, phone: e.target.value })} className="input-field !py-2 !w-44" placeholder="254712345678" /></div>
          <div><label className="block text-xs mb-1" style={{ color: '#555' }}>Email</label><input value={newTeacher.email} onChange={e => setNewTeacher({ ...newTeacher, email: e.target.value })} className="input-field !py-2 !w-48" /></div>
          <div>
            <label className="block text-xs mb-1" style={{ color: '#555' }}>Role</label>
            <select value={newTeacher.role} onChange={e => setNewTeacher({ ...newTeacher, role: e.target.value })} className="input-field !py-2">
              <option value="teacher">Teacher</option>
              <option value="head">Headteacher</option>
            </select>
          </div>
          <button type="submit" className="btn-secondary">+ Add</button>
        </form>
      </div>
    </div>
  );
}