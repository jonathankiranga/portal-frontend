import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { setupSchool, getSalesReps } from '../utils/api.js';

const DEFAULT_CLASSES = ['PP1', 'PP2', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9'];

const EMPTY_FORM = {
  school_name: '', region: '', contact_name: '', contact_phone: '', contact_email: '',
  headteacher_name: '', headteacher_phone: '', headteacher_email: '',
  academic_year: new Date().getFullYear(), premium_payment_model: 'parent',
  class_names: DEFAULT_CLASSES.join(', '), streams: ''
};

export default function SetupSchoolPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [reps, setReps] = useState([]);
  const [repMode, setRepMode] = useState('none');
  const [repId, setRepId] = useState('');
  const [newRep, setNewRep] = useState({ full_name: '', phone: '', email: '', commission_value: '0' });
  const [loadingReps, setLoadingReps] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    getSalesReps()
      .then(data => {
        const list = data.sales_reps || [];
        setReps(list);
        if (list.length) {
          setRepMode('existing');
          setRepId(list[0].rep_id);
        } else {
          setRepMode('new');
        }
      })
      .catch(err => setError(err.response?.data?.error || 'Could not load sales representatives.'))
      .finally(() => setLoadingReps(false));
  }, []);

  function set(field) {
    return e => setForm(current => ({ ...current, [field]: e.target.value }));
  }

  function setRep(field) {
    return e => setNewRep(current => ({ ...current, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const body = {
        ...form,
        academic_year: parseInt(form.academic_year, 10),
        class_names: form.class_names.split(',').map(s => s.trim()).filter(Boolean),
        streams: form.streams.split(',').map(s => s.trim()).filter(Boolean)
      };
      if (repMode === 'existing') body.sales_rep_id = repId;
      if (repMode === 'new') {
        body.sales_rep = {
          ...newRep,
          commission_value: Number(newRep.commission_value) || 0
        };
      }
      const data = await setupSchool(body);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to set up school. No changes were confirmed.');
    } finally {
      setLoading(false);
    }
  }

  function resetForAnother() {
    setForm(EMPTY_FORM);
    setResult(null);
    setError('');
    setNewRep({ full_name: '', phone: '', email: '', commission_value: '0' });
    if (reps.length) {
      setRepMode('existing');
      setRepId(reps[0].rep_id);
    } else {
      setRepMode('new');
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 md:py-8">
      <Link to="/schools" className="text-sm font-medium" style={{ color: '#7B4F9B' }}>← All schools</Link>
      <div className="mt-2 mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: '#7B4F9B' }}>School onboarding</p>
        <h1 className="text-2xl font-bold" style={{ color: '#30213D' }}>Set Up a School</h1>
        <p className="text-sm mt-1" style={{ color: '#777' }}>Enter the school and headteacher details, then assign an existing sales representative or create a new one.</p>
      </div>

      {error && <div className="mb-5 p-3 rounded-lg text-sm" role="alert" style={{ backgroundColor: '#FFEBEE', color: '#C62828' }}>{error}</div>}

      {result ? (
        <div className="card p-6 md:p-8">
          <div className="mb-5 p-4 rounded-lg" style={{ backgroundColor: '#E8F5E9', color: '#256B36' }}>
            <div className="font-semibold">School created successfully</div>
            <p className="text-sm mt-1">The school and headteacher records were created.</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div><div className="text-xs mb-1" style={{ color: '#888' }}>School</div><strong>{result.school_name}</strong><div className="font-mono text-xs mt-1">{result.school_id}</div></div>
            <div><div className="text-xs mb-1" style={{ color: '#888' }}>Headteacher</div><strong>{form.headteacher_name}</strong><div className="font-mono text-xs mt-1">{result.headteacher_id}</div></div>
            <div><div className="text-xs mb-1" style={{ color: '#888' }}>Sales representative</div><strong>{result.sales_rep_name || (result.sales_rep_id ? result.sales_rep_id : 'Not assigned')}</strong></div>
            <div><div className="text-xs mb-1" style={{ color: '#888' }}>Classes created</div><strong>{(result.classes || []).length}</strong><div className="text-xs mt-1" style={{ color: '#888' }}>{(result.classes || []).map(c => c.class_name).join(', ')}</div></div>
          </div>
          <div className="mt-5 p-4 rounded-lg text-sm" style={{ backgroundColor: '#F7F4F9', color: '#5C3D76' }}>
            CBC learning areas, strands, terms, rubric and exam sessions have been prepared. Fee amounts are not automatically added; configure the school's fee structure separately.
          </div>
          <div className="flex flex-wrap gap-3 mt-6">
            <button onClick={() => navigate(`/schools/${result.school_id}`)} className="btn-primary !w-auto px-6">Open School</button>
            <button onClick={resetForAnother} className="btn-secondary !w-auto px-5">Set Up Another School</button>
            <Link to="/schools" className="btn-secondary !w-auto px-5">All Schools</Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <section className="card p-5 md:p-6">
            <div className="flex items-center gap-3 mb-5">
              <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold" style={{ backgroundColor: '#F1EAF5', color: '#70428E' }}>1</span>
              <div><h2 className="font-semibold">School details</h2><p className="text-xs mt-1" style={{ color: '#888' }}>Basic identity and contact information</p></div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">School name *</label>
                <input required value={form.school_name} onChange={set('school_name')} className="input-field" placeholder="e.g. Greenfield Academy" />
              </div>
              <div><label className="block text-sm font-medium mb-1">Region / County</label><input value={form.region} onChange={set('region')} className="input-field" placeholder="e.g. Nairobi" /></div>
              <div><label className="block text-sm font-medium mb-1">Academic year</label><input required type="number" min="2020" max="2100" value={form.academic_year} onChange={set('academic_year')} className="input-field" /></div>
              <div><label className="block text-sm font-medium mb-1">School contact person</label><input value={form.contact_name} onChange={set('contact_name')} className="input-field" /></div>
              <div><label className="block text-sm font-medium mb-1">School contact phone</label><input value={form.contact_phone} onChange={set('contact_phone')} className="input-field" placeholder="2547…" /></div>
              <div className="md:col-span-2"><label className="block text-sm font-medium mb-1">School contact email</label><input type="email" value={form.contact_email} onChange={set('contact_email')} className="input-field" /></div>
            </div>
          </section>

          <section className="card p-5 md:p-6">
            <div className="flex items-center gap-3 mb-5">
              <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold" style={{ backgroundColor: '#F1EAF5', color: '#70428E' }}>2</span>
              <div><h2 className="font-semibold">Headteacher account</h2><p className="text-xs mt-1" style={{ color: '#888' }}>This creates a headteacher record linked to this school, not a sales representative.</p></div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div><label className="block text-sm font-medium mb-1">Full name *</label><input required value={form.headteacher_name} onChange={set('headteacher_name')} className="input-field" /></div>
              <div><label className="block text-sm font-medium mb-1">Phone number *</label><input required value={form.headteacher_phone} onChange={set('headteacher_phone')} className="input-field" placeholder="2547…" /></div>
              <div className="md:col-span-2"><label className="block text-sm font-medium mb-1">Email address</label><input type="email" value={form.headteacher_email} onChange={set('headteacher_email')} className="input-field" placeholder="headteacher@school.ac.ke" /><p className="text-xs mt-1" style={{ color: '#999' }}>Used for email OTP login where available.</p></div>
            </div>
          </section>

          <section className="card p-5 md:p-6">
            <div className="flex items-center gap-3 mb-5">
              <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold" style={{ backgroundColor: '#F1EAF5', color: '#70428E' }}>3</span>
              <div><h2 className="font-semibold">Sales representative assignment</h2><p className="text-xs mt-1" style={{ color: '#888' }}>Choose a representative independently of the headteacher.</p></div>
            </div>
            {loadingReps ? <p className="text-sm" style={{ color: '#888' }}>Loading sales representatives…</p> : (
              <>
                <div className="flex flex-wrap gap-2 mb-4">
                  <button type="button" onClick={() => setRepMode('existing')} className={repMode === 'existing' ? 'btn-primary !w-auto px-4 py-2' : 'btn-secondary !w-auto px-4 py-2'} disabled={!reps.length}>Select existing</button>
                  <button type="button" onClick={() => setRepMode('new')} className={repMode === 'new' ? 'btn-primary !w-auto px-4 py-2' : 'btn-secondary !w-auto px-4 py-2'}>Create new</button>
                  <button type="button" onClick={() => setRepMode('none')} className={repMode === 'none' ? 'btn-primary !w-auto px-4 py-2' : 'btn-secondary !w-auto px-4 py-2'}>Assign later</button>
                </div>
                {repMode === 'existing' && (
                  <div>
                    <label className="block text-sm font-medium mb-1">Sales representative *</label>
                    <select required value={repId} onChange={e => setRepId(e.target.value)} className="input-field">
                      <option value="">Select a representative</option>
                      {reps.map(rep => <option key={rep.rep_id} value={rep.rep_id}>{rep.full_name} · {rep.rep_id}</option>)}
                    </select>
                  </div>
                )}
                {repMode === 'new' && (
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="md:col-span-2"><label className="block text-sm font-medium mb-1">Representative full name *</label><input required value={newRep.full_name} onChange={setRep('full_name')} className="input-field" /></div>
                    <div><label className="block text-sm font-medium mb-1">Phone</label><input value={newRep.phone} onChange={setRep('phone')} className="input-field" placeholder="2547…" /></div>
                    <div><label className="block text-sm font-medium mb-1">Email</label><input type="email" value={newRep.email} onChange={setRep('email')} className="input-field" /></div>
                    <div><label className="block text-sm font-medium mb-1">Commission (%)</label><input type="number" min="0" step="0.5" value={newRep.commission_value} onChange={setRep('commission_value')} className="input-field" /></div>
                  </div>
                )}
                {repMode === 'none' && <p className="text-sm p-3 rounded-lg" style={{ backgroundColor: '#FFF8E8', color: '#8A5A00' }}>The school will be created without a sales representative. You can assign one later from the school record.</p>}
              </>
            )}
          </section>

          <section className="card p-5 md:p-6">
            <div className="flex items-center gap-3 mb-5">
              <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold" style={{ backgroundColor: '#F1EAF5', color: '#70428E' }}>4</span>
              <div><h2 className="font-semibold">Classes and subscription setup</h2><p className="text-xs mt-1" style={{ color: '#888' }}>Set the school's initial CBC class structure.</p></div>
            </div>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium mb-1">Class levels (comma separated)</label><input required value={form.class_names} onChange={set('class_names')} className="input-field" /><p className="text-xs mt-1" style={{ color: '#999' }}>Default: PP1, PP2 and Grade 1–9. Learning areas are seeded for the selected levels.</p></div>
              <div><label className="block text-sm font-medium mb-1">Streams (optional)</label><input value={form.streams} onChange={set('streams')} className="input-field" placeholder="e.g. East, West" /><p className="text-xs mt-1" style={{ color: '#999' }}>Leave blank if the school does not divide classes into streams.</p></div>
              <div><label className="block text-sm font-medium mb-1">Premium subscription payment model</label><select value={form.premium_payment_model} onChange={set('premium_payment_model')} className="input-field"><option value="parent">Parents pay per child</option><option value="school">School pays for all parents</option></select></div>
            </div>
          </section>

          <div className="card p-4 md:p-5">
            <p className="text-sm font-medium mb-1">Before creating the school</p>
            <p className="text-xs leading-5" style={{ color: '#777' }}>The process creates the school, headteacher, selected sales-rep assignment, classes and CBC structures in one transaction. It does not create default fee amounts. Configure school fees separately after setup.</p>
            <button type="submit" disabled={loading || loadingReps || (repMode === 'existing' && !repId)} className="btn-primary mt-4">
              {loading ? 'Creating school…' : 'Create School and Set Up CBC'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
