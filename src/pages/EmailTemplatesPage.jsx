import React, { useEffect, useState } from 'react';
import { getEmailTemplates, updateEmailTemplate, resetEmailTemplate, testEmailTemplate } from '../utils/api.js';

const TOKENS = {
  otp_verification: ['{{otp_code}}'],
  terms_acceptance: ['{{terms_html}}', '{{terms_text}}', '{{product_name}}', '{{terms_version}}'],
  point_of_contact: ['{{contact_name}}', '{{school_name}}', '{{school_id}}', '{{headteacher_name}}', '{{headteacher_email}}', '{{headteacher_portal_url}}', '{{teacher_portal_url}}', '{{parent_portal_url}}', '{{school_portal_url}}']
};

export default function EmailTemplatesPage() {
  const [templates, setTemplates] = useState({});
  const [key, setKey] = useState('');
  const [draft, setDraft] = useState({ subject: '', html: '', text: '' });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function load(preferred) {
    setLoading(true); setError('');
    try {
      const response = await getEmailTemplates();
      const rows = response.templates || {};
      const chosen = (preferred && rows[preferred]) ? preferred : ((key && rows[key]) ? key : (Object.keys(rows)[0] || ''));
      setTemplates(rows); setKey(chosen);
      setDraft(chosen ? { subject: rows[chosen].subject || '', html: rows[chosen].html || '', text: rows[chosen].text || '' } : { subject: '', html: '', text: '' });
    } catch (e) { setError(e.response?.data?.error || 'Unable to load email templates.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(''); }, []);
  function choose(next) { setKey(next); setDraft({ subject: templates[next].subject || '', html: templates[next].html || '', text: templates[next].text || '' }); setError(''); setNotice(''); }
  function change(field, value) { setDraft(old => ({ ...old, [field]: value })); }

  async function save() {
    setBusy(true); setError(''); setNotice('');
    try { await updateEmailTemplate(key, draft); setNotice('Template saved.'); await load(key); }
    catch (e) { setError(e.response?.data?.error || 'Unable to save this template.'); }
    finally { setBusy(false); }
  }
  async function restore() {
    if (!window.confirm('Restore this template to its built-in default? The saved custom version will be removed.')) return;
    setBusy(true); setError(''); setNotice('');
    try { await resetEmailTemplate(key); setNotice('Default template restored.'); await load(key); }
    catch (e) { setError(e.response?.data?.error || 'Unable to restore the default.'); }
    finally { setBusy(false); }
  }
  async function sendTest() {
    setBusy(true); setError(''); setNotice('');
    try {
      const result = await testEmailTemplate(key);
      if (result.success) setNotice('Test email sent to ' + result.recipient + '.');
      else setError(result.error || ('Test email was not confirmed as sent. Status: ' + (result.status || 'unknown')));
    } catch (e) { setError(e.response?.data?.error || 'Unable to send the test email.'); }
    finally { setBusy(false); }
  }

  const current = templates[key];
  return <div className='max-w-7xl mx-auto px-4 py-6 md:py-8'>
    <div className='mb-6'><p className='text-xs font-semibold uppercase tracking-wider mb-1' style={{ color: '#7B4F9B' }}>Administration</p><h1 className='text-2xl font-bold' style={{ color: '#30213D' }}>System Email Templates</h1><p className='text-sm mt-1' style={{ color: '#777' }}>Edit the subject, HTML body and plain-text body of supported system emails.</p></div>
    {error && <div className='mb-4 p-3 rounded-lg text-sm' style={{ backgroundColor: '#FFEBEE', color: '#C62828' }}>{error}</div>}
    {notice && <div className='mb-4 p-3 rounded-lg text-sm' style={{ backgroundColor: '#E8F5E9', color: '#2E7D32' }}>{notice}</div>}
    {loading ? <div className='card p-10 text-center'>Loading email templates…</div> : <div className='grid lg:grid-cols-[250px_minmax(0,1fr)] gap-5 items-start'>
      <aside className='card p-3'><h2 className='px-3 py-2 text-xs font-semibold uppercase' style={{ color: '#888' }}>Available templates</h2>
        {Object.entries(templates).map(([id, item]) => <button key={id} onClick={() => choose(id)} className='w-full text-left px-3 py-3 rounded-lg text-sm mb-1' style={key === id ? { backgroundColor: '#F4F0F6', color: '#7B4F9B', fontWeight: 600 } : { color: '#555' }}>{item.label || id}</button>)}
      </aside>
      {current && <section className='card p-5 md:p-6'>
        <div className='flex flex-wrap items-center justify-between gap-3 mb-5'><div><h2 className='text-lg font-bold'>{current.label || key}</h2><p className='text-xs mt-1' style={{ color: '#888' }}>Saved in the existing app_settings table.</p></div>
          <div className='flex flex-wrap gap-2'><button className='btn-secondary' disabled={busy} onClick={sendTest}>Send Test Email</button><button className='btn-secondary' disabled={busy} onClick={restore}>Restore Default</button><button className='btn-primary !w-auto px-5 py-2.5' disabled={busy} onClick={save}>{busy ? 'Please wait…' : 'Save Template'}</button></div></div>
        <label className='block text-sm font-semibold mb-2'>Email subject</label><input className='input-field mb-5' maxLength={500} value={draft.subject} onChange={e => change('subject', e.target.value)} />
        <label className='block text-sm font-semibold mb-2'>HTML email body</label><textarea className='input-field mb-5 font-mono text-sm' rows={15} maxLength={100000} spellCheck={false} value={draft.html} onChange={e => change('html', e.target.value)} />
        <label className='block text-sm font-semibold mb-2'>Plain-text email body</label><textarea className='input-field mb-5 font-mono text-sm' rows={9} maxLength={100000} spellCheck={false} value={draft.text} onChange={e => change('text', e.target.value)} />
        <div className='rounded-lg p-4' style={{ backgroundColor: '#F8F6FA' }}><h3 className='text-sm font-semibold mb-2'>Available placeholders</h3><div className='flex flex-wrap gap-2'>{(TOKENS[key] || []).map(token => <code key={token} className='text-xs rounded px-2 py-1 bg-white border'>{token}</code>)}</div><p className='text-xs mt-3 leading-5' style={{ color: '#777' }}>Keep placeholders exactly as shown. Test emails use sample values and are sent to the administrator email configured on the backend.</p></div>
      </section>}
    </div>}
  </div>;
}