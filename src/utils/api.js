import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://school.goldleaflabs.co.ke',
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use(config => {
  const token = sessionStorage.getItem('admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export async function requestAdminOtp(email) {
  const { data } = await api.post('/admin/api/request-otp', { email });
  return data;
}

export async function verifyAdminOtp(session_id, code) {
  const { data } = await api.post('/admin/api/verify-otp', { session_id, code });
  return data;
}

export async function getStats() {
  const { data } = await api.get('/admin/api/_stats');
  return data;
}

export async function getSchools() {
  const { data } = await api.get('/admin/api/schools');
  return data;
}

export async function updateSchoolSalesRep(schoolId, sales_rep_id) {
  const { data } = await api.put(`/admin/api/schools/${schoolId}/sales-rep`, { sales_rep_id });
  return data;
}

export async function getSchoolDetails(schoolId, year) {
  const { data } = await api.get(`/admin/api/schools/${schoolId}/details`, { params: { year } });
  return data;
}

export async function getSchoolTeachers(schoolId, includeArchived = false) {
  const { data } = await api.get('/admin/api/teachers', {
    params: { school_id: schoolId, include_archived: includeArchived ? 1 : 0 }
  });
  return data.teachers || [];
}

export async function setupSchool(body) {
  const { data } = await api.post('/admin/api/schools/setup', body, { timeout: 120000 });
  return data;
}

export async function deleteSchool(schoolId) {
  const { data } = await api.delete(`/admin/api/schools/${schoolId}`);
  return data;
}

export async function getSchoolMpesa(schoolId) {
  const { data } = await api.get(`/admin/api/schools/${schoolId}/mpesa`, { timeout: 30000 });
  return data;
}

export async function updateSchoolMpesa(schoolId, body) {
  const { data } = await api.put(`/admin/api/schools/${schoolId}/mpesa`, body, { timeout: 30000 });
  return data;
}

export async function getRevenue(year) {
  const { data } = await api.get('/admin/api/revenue', { params: { year } });
  return data;
}

export async function getRevenueBySalesRep(year) {
  const { data } = await api.get('/admin/api/revenue/sales-reps', { params: { year } });
  return data;
}

export async function getPremiumRevenueByRep(year) {
  const { data } = await api.get('/admin/api/revenue/premium-by-sales-rep', { params: { year } });
  return data;
}

export async function getSalesReps() {
  const { data } = await api.get('/admin/api/sales-reps');
  return data;
}

export async function createSalesRep(body) {
  const { data } = await api.post('/admin/api/sales-reps', body, { timeout: 30000 });
  return data;
}

export async function updateSalesRep(repId, body) {
  const { data } = await api.put(`/admin/api/sales-reps/${repId}`, body, { timeout: 30000 });
  return data;
}

export async function deleteSalesRep(repId) {
  const { data } = await api.delete(`/admin/api/sales-reps/${repId}`);
  return data;
}

export async function getAppSettings() {
  const { data } = await api.get('/admin/api/settings');
  return data;
}

export async function updateAppSettings(settings) {
  const { data } = await api.post('/admin/api/settings', { settings });
  return data;
}

export async function getFees(schoolId) {
  const { data } = await api.get('/admin/api/fees', { params: { school_id: schoolId } });
  return data;
}

export async function createFee(body) {
  const { data } = await api.post('/admin/api/fees', body);
  return data;
}

export async function deleteFee(feeId) {
  const { data } = await api.delete(`/admin/api/fees/${feeId}`);
  return data;
}

// Classes
export async function addClass(schoolId, body) {
  const { data } = await api.post(`/admin/api/schools/${schoolId}/classes`, body, { timeout: 30000 });
  return data;
}

export async function updateClass(classId, body) {
  const { data } = await api.put(`/admin/api/classes/${classId}`, body, { timeout: 30000 });
  return data;
}

export async function deleteClass(classId) {
  const { data } = await api.delete(`/admin/api/classes/${classId}`, { timeout: 60000 });
  return data;
}

// Learning areas
export async function addLearningArea(schoolId, body) {
  const { data } = await api.post(`/admin/api/schools/${schoolId}/learning-areas`, body, { timeout: 30000 });
  return data;
}

export async function updateLearningArea(areaId, body) {
  const { data } = await api.put(`/admin/api/learning-areas/${areaId}`, body, { timeout: 30000 });
  return data;
}

export async function deleteLearningArea(areaId) {
  const { data } = await api.delete(`/admin/api/learning-areas/${areaId}`, { timeout: 30000 });
  return data;
}

// Curriculum strands and sub-strands — the same tables used by teacher assessments and reports.
export async function addStrand(body) {
  const { data } = await api.post('/admin/api/strands', body, { timeout: 30000 });
  return data;
}
export async function updateStrand(strandId, body) {
  const { data } = await api.put(`/admin/api/strands/${strandId}`, body, { timeout: 30000 });
  return data;
}
export async function deleteStrand(strandId) {
  const { data } = await api.delete(`/admin/api/strands/${strandId}`, { timeout: 30000 });
  return data;
}
export async function addSubStrand(body) {
  const { data } = await api.post('/admin/api/sub-strands', body, { timeout: 30000 });
  return data;
}
export async function updateSubStrand(subStrandId, body) {
  const { data } = await api.put(`/admin/api/sub-strands/${subStrandId}`, body, { timeout: 30000 });
  return data;
}
export async function deleteSubStrand(subStrandId) {
  const { data } = await api.delete(`/admin/api/sub-strands/${subStrandId}`, { timeout: 30000 });
  return data;
}

// Seed structural data for an existing school
export async function seedSchoolStructure(schoolId, year) {
  const { data } = await api.post(`/admin/api/schools/${schoolId}/seed-structure`, { year }, { timeout: 120000 });
  return data;
}

// Teachers
export async function addTeacher(schoolId, body) {
  const { data } = await api.post(`/admin/api/teachers`, { ...body, school_id: schoolId }, { timeout: 60000 });
  return data;
}

export async function updateTeacher(teacherId, body) {
  const { data } = await api.put(`/admin/api/teachers/${teacherId}`, body, { timeout: 60000 });
  return data;
}

export async function deleteTeacher(teacherId) {
  const { data } = await api.delete(`/admin/api/teachers/${teacherId}`, { timeout: 60000 });
  return data;
}

// Premium (per-school subscription management)
export async function getSchoolPremium(schoolId) {
  const { data } = await api.get(`/admin/api/schools/${schoolId}/premium`, { timeout: 30000 });
  return data;
}

export async function updateSchoolPremiumSettings(schoolId, body) {
  const { data } = await api.put(`/admin/api/schools/${schoolId}/premium-settings`, body, { timeout: 30000 });
  return data;
}

export async function paySchoolPremium(schoolId, phone) {
  const { data } = await api.post(`/admin/api/schools/${schoolId}/premium/pay`, { phone }, { timeout: 60000 });
  return data;
}


// ── Commission Management ────────────────────────────────────

export async function getCommissionTerms() {
  const { data } = await api.get('/admin/api/commission/terms');
  return data;
}

export async function calculateCommission(repId, term, year) {
  const { data } = await api.get('/admin/api/commission/calculate', { params: { rep_id: repId, term, year } });
  return data;
}

export async function getCommissionPayments(filters = {}) {
  const { data } = await api.get('/admin/api/commission/payments', { params: filters });
  return data;
}

export async function requestCommissionPayment(body) {
  const { data } = await api.post('/admin/api/commission/payments', body, { timeout: 30000 });
  return data;
}

export async function approveCommissionPayment(paymentId, body) {
  const { data } = await api.put(`/admin/api/commission/payments/${paymentId}/approve`, body);
  return data;
}

export async function rejectCommissionPayment(paymentId, body) {
  const { data } = await api.put(`/admin/api/commission/payments/${paymentId}/reject`, body);
  return data;
}

export async function markCommissionPaid(paymentId, body) {
  const { data } = await api.put(`/admin/api/commission/payments/${paymentId}/mark-paid`, body);
  return data;
}

export async function getCommissionAuditLog(filters = {}) {
  const { data } = await api.get('/admin/api/commission/audit-log', { params: filters });
  return data;
}

export async function getRevenueBySalesRepByTerm(term, year) {
  const params = {};
  if (term) params.term = term;
  if (year) params.year = year;
  const { data } = await api.get('/admin/api/revenue/sales-reps-by-term', { params });
  return data;
}
// ── Wallet ────────────────────────────────────────────────────
export async function getAllWallets() {
  const { data } = await api.get('/admin/api/wallets');
  return data;
}

export async function getWalletWithdrawals() {
  const { data } = await api.get('/admin/api/wallet-withdrawals');
  return data;
}

export async function getPendingWalletWithdrawals() {
  const { data } = await api.get('/admin/api/wallet-withdrawals/pending');
  return data;
}

export async function getWalletWithdrawalSettings() {
  const { data } = await api.get('/admin/api/wallet-withdrawal-settings');
  return data;
}

export async function updateWalletWithdrawalSettings(body) {
  const { data } = await api.put('/admin/api/wallet-withdrawal-settings', body);
  return data;
}

export async function approveWalletWithdrawal(withdrawalId) {
  const { data } = await api.put(`/admin/api/wallet-withdrawals/${withdrawalId}/approve`, {}, { timeout: 60000 });
  return data;
}

export async function rejectWalletWithdrawal(withdrawalId, reason) {
  const { data } = await api.put(`/admin/api/wallet-withdrawals/${withdrawalId}/reject`, { reason });
  return data;
}

export async function getRepWallet(repId) {
  const { data } = await api.get(`/admin/api/wallets/${repId}`);
  return data;
}

export async function getEmailTemplates() {
  const { data } = await api.get('/admin/api/email-templates');
  return data;
}

export async function updateEmailTemplate(key, template) {
  const { data } = await api.put(`/admin/api/email-templates/${key}`, template);
  return data;
}

export async function resetEmailTemplate(key) {
  const { data } = await api.delete(`/admin/api/email-templates/${key}`);
  return data;
}

export async function testEmailTemplate(key) {
  const { data } = await api.post(`/admin/api/email-templates/${key}/test`);
  return data;
}

export default api;


// Parent contacts and one-hour subscription exemption
export async function getParents(schoolId) {
  const { data } = await api.get('/admin/api/parents', {
    params: schoolId ? { school_id: schoolId } : {}
  });
  return data.parents || [];
}

export async function updateParentContact(parentAccountId, email) {
  const { data } = await api.put(`/admin/api/parents/${parentAccountId}/contact`, { email });
  return data;
}

export async function getParentDemoAccess(parentAccountId) {
  const { data } = await api.get(`/admin/api/parents/${parentAccountId}/demo-access`);
  return data;
}

export async function grantParentDemoAccess(parentAccountId, schoolId, reason) {
  const { data } = await api.post(`/admin/api/parents/${parentAccountId}/demo-access`, {
    school_id: schoolId,
    duration_hours: 1,
    reason
  });
  return data;
}

export async function revokeParentDemoAccess(parentAccountId, grantId) {
  const { data } = await api.delete(`/admin/api/parents/${parentAccountId}/demo-access/${grantId}`);
  return data;
}
