'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, CheckCircle, XCircle, Clock, RefreshCw,
  Filter, Loader2, AlertCircle, ExternalLink, Plus,
  Trash2, PenLine, ChevronDown, ToggleRight
} from 'lucide-react';
import {
  getMentorApplicationsClient,
  updateMentorApplicationStatusClient,
  getMentorsAdminClient,
  createMentorAdminClient,
  updateMentorAdminClient,
  deleteMentorAdminClient
} from '@/lib/services/clientService';

const TABS = ['Applications', 'Mentors'] as const;
type Tab = typeof TABS[number];

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-100',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  rejected: 'bg-red-50 text-red-700 border-red-100'
};

const MENTOR_STATUS_STYLES: Record<string, string> = {
  active: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  inactive: 'bg-gray-100 text-gray-600 border-gray-200'
};

export default function AdminMentorApplicationsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('Applications');

  // -- Applications state --
  const [applications, setApplications] = useState<any[]>([]);
  const [appFilter, setAppFilter] = useState<string>('all');
  const [appLoading, setAppLoading] = useState(true);
  const [appError, setAppError] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // -- Mentors state --
  const [mentors, setMentors] = useState<any[]>([]);
  const [mentorLoading, setMentorLoading] = useState(false);
  const [mentorError, setMentorError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editMentor, setEditMentor] = useState<any | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // -- New mentor form state --
  const [newMentor, setNewMentor] = useState({
    name: '', university: '', course: '', country: '', linkedin: '', bio: '', status: 'active'
  });

  // --- Load Applications ---
  const loadApplications = useCallback(async () => {
    setAppLoading(true);
    setAppError('');
    try {
      const data = await getMentorApplicationsClient();
      setApplications(data);
    } catch (e: any) {
      setAppError(e.message || 'Failed to load applications');
    } finally {
      setAppLoading(false);
    }
  }, []);

  // --- Load Mentors ---
  const loadMentors = useCallback(async () => {
    setMentorLoading(true);
    setMentorError('');
    try {
      const data = await getMentorsAdminClient();
      setMentors(data);
    } catch (e: any) {
      setMentorError(e.message || 'Failed to load mentors');
    } finally {
      setMentorLoading(false);
    }
  }, []);

  useEffect(() => { loadApplications(); }, [loadApplications]);
  useEffect(() => {
    if (activeTab === 'Mentors') loadMentors();
  }, [activeTab, loadMentors]);

  // --- Update application status ---
  const handleStatusUpdate = async (id: string, status: 'approved' | 'rejected') => {
    setUpdatingId(id);
    try {
      await updateMentorApplicationStatusClient(id, status);
      setApplications(prev =>
        prev.map(a => a._id === id ? { ...a, status } : a)
      );
    } catch (e: any) {
      alert(e.message || 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  // --- Toggle mentor status ---
  const handleToggleMentorStatus = async (mentor: any) => {
    const newStatus = mentor.status === 'active' ? 'inactive' : 'active';
    try {
      await updateMentorAdminClient(mentor._id, { status: newStatus });
      setMentors(prev =>
        prev.map(m => m._id === mentor._id ? { ...m, status: newStatus } : m)
      );
    } catch (e: any) {
      alert(e.message || 'Failed to update status');
    }
  };

  // --- Delete mentor ---
  const handleDeleteMentor = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this mentor?')) return;
    setDeletingId(id);
    try {
      await deleteMentorAdminClient(id);
      setMentors(prev => prev.filter(m => m._id !== id));
    } catch (e: any) {
      alert(e.message || 'Failed to delete mentor');
    } finally {
      setDeletingId(null);
    }
  };

  // --- Save edited mentor ---
  const handleSaveEdit = async () => {
    if (!editMentor) return;
    try {
      const updated = await updateMentorAdminClient(editMentor._id, editMentor);
      setMentors(prev => prev.map(m => m._id === updated._id ? updated : m));
      setEditMentor(null);
    } catch (e: any) {
      alert(e.message || 'Failed to update mentor');
    }
  };

  // --- Create new mentor ---
  const handleCreateMentor = async () => {
    if (!newMentor.name || !newMentor.university || !newMentor.course || !newMentor.country || !newMentor.linkedin || !newMentor.bio) {
      alert('Please fill all required fields');
      return;
    }
    try {
      const created = await createMentorAdminClient({ ...newMentor, isMock: false });
      setMentors(prev => [created, ...prev]);
      setShowAddForm(false);
      setNewMentor({ name: '', university: '', course: '', country: '', linkedin: '', bio: '', status: 'active' });
    } catch (e: any) {
      alert(e.message || 'Failed to create mentor');
    }
  };

  const filteredApps = appFilter === 'all'
    ? applications
    : applications.filter(a => a.status === appFilter);

  const appCounts = {
    all: applications.length,
    pending: applications.filter(a => a.status === 'pending').length,
    approved: applications.filter(a => a.status === 'approved').length,
    rejected: applications.filter(a => a.status === 'rejected').length,
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 lg:py-14">

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Admin Panel</h1>
          <p className="text-xs text-gray-500 mt-1">Manage mentor applications and the mentor directory.</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-100">
          <AlertCircle className="h-3.5 w-3.5 text-amber-500" />
          <span className="text-xs font-semibold text-amber-700">Admin Access Only</span>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 p-1 rounded-2xl bg-gray-100/70 mb-8 w-fit">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === tab
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab}
            {tab === 'Applications' && appCounts.pending > 0 && (
              <span className="ml-2 inline-flex items-center justify-center h-4 w-4 rounded-full bg-amber-500 text-white text-[9px] font-bold">
                {appCounts.pending}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ======================== APPLICATIONS TAB ======================== */}
      {activeTab === 'Applications' && (
        <div>
          {/* Filter chips */}
          <div className="flex flex-wrap gap-2 mb-6">
            {(['all', 'pending', 'approved', 'rejected'] as const).map(f => (
              <button
                key={f}
                onClick={() => setAppFilter(f)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  appFilter === f
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)} ({appCounts[f]})
              </button>
            ))}

            <button
              onClick={loadApplications}
              className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-gray-600 border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
          </div>

          {appLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
              <span className="ml-3 text-sm text-gray-500">Loading applications...</span>
            </div>
          ) : appError ? (
            <div className="text-center py-16 text-sm text-red-500">{appError}</div>
          ) : filteredApps.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-gray-200 rounded-3xl bg-gray-50/20">
              <p className="text-sm text-gray-500">No {appFilter !== 'all' ? appFilter : ''} applications found.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredApps.map((app, idx) => (
                <motion.div
                  key={app._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className="rounded-2xl border border-gray-150 bg-white p-5 sm:p-6 hover:border-gray-200 hover:shadow-md transition-all"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    {/* Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="h-10 w-10 rounded-full bg-indigo-50 flex items-center justify-center shrink-0">
                          <span className="text-xs font-extrabold text-indigo-600">
                            {app.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-gray-900">{app.name}</h3>
                          <p className="text-xs text-gray-500">{app.university} • {app.program}</p>
                        </div>
                        <span className={`ml-auto sm:ml-0 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${STATUS_STYLES[app.status]}`}>
                          {app.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs mb-3">
                        <div>
                          <span className="text-[10px] font-bold uppercase text-gray-400">Country</span>
                          <p className="font-semibold text-gray-800">{app.country}</p>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase text-gray-400">Applied</span>
                          <p className="font-semibold text-gray-800">
                            {new Date(app.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <a
                            href={app.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-700 font-semibold"
                          >
                            LinkedIn <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>

                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                        <p className="text-[10px] font-bold uppercase text-gray-400 mb-1">Motivation</p>
                        <p className="text-xs text-gray-700 leading-relaxed">{app.reason}</p>
                      </div>
                    </div>

                    {/* Actions */}
                    {app.status === 'pending' && (
                      <div className="flex sm:flex-col gap-2 shrink-0">
                        <button
                          onClick={() => handleStatusUpdate(app._id, 'approved')}
                          disabled={updatingId === app._id}
                          className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl hover:bg-emerald-100 disabled:opacity-50 transition-colors"
                        >
                          {updatingId === app._id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CheckCircle className="h-3.5 w-3.5" />
                          )}
                          Approve
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(app._id, 'rejected')}
                          disabled={updatingId === app._id}
                          className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl hover:bg-red-100 disabled:opacity-50 transition-colors"
                        >
                          {updatingId === app._id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5" />
                          )}
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ======================== MENTORS TAB ======================== */}
      {activeTab === 'Mentors' && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <p className="text-xs text-gray-500">{mentors.length} mentor{mentors.length !== 1 ? 's' : ''} in directory</p>
            <button
              onClick={() => setShowAddForm(v => !v)}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" /> Add Mentor
            </button>
          </div>

          {/* Add form */}
          <AnimatePresence>
            {showAddForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6 overflow-hidden"
              >
                <div className="rounded-2xl border border-indigo-100 bg-indigo-50/30 p-5 sm:p-6">
                  <h3 className="text-sm font-bold text-gray-900 mb-4">Add New Mentor</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {([
                      ['name', 'Full Name', 'text'],
                      ['university', 'University', 'text'],
                      ['course', 'Program / Course', 'text'],
                      ['country', 'Country', 'text'],
                      ['linkedin', 'LinkedIn URL', 'url'],
                    ] as const).map(([field, label, type]) => (
                      <div key={field}>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">{label} *</label>
                        <input
                          type={type}
                          value={newMentor[field as keyof typeof newMentor]}
                          onChange={e => setNewMentor(prev => ({ ...prev, [field]: e.target.value }))}
                          className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs focus:border-indigo-500 focus:outline-none bg-white"
                        />
                      </div>
                    ))}
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">Status</label>
                      <select
                        value={newMentor.status}
                        onChange={e => setNewMentor(prev => ({ ...prev, status: e.target.value }))}
                        className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs focus:border-indigo-500 focus:outline-none bg-white"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                  <div className="mt-3">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">Bio *</label>
                    <textarea
                      value={newMentor.bio}
                      onChange={e => setNewMentor(prev => ({ ...prev, bio: e.target.value }))}
                      rows={3}
                      className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs focus:border-indigo-500 focus:outline-none bg-white resize-none"
                    />
                  </div>
                  <div className="mt-4 flex gap-3">
                    <button onClick={handleCreateMentor} className="px-5 py-2 text-xs font-bold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors">
                      Create Mentor
                    </button>
                    <button onClick={() => setShowAddForm(false)} className="px-4 py-2 text-xs font-semibold text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                      Cancel
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {mentorLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
              <span className="ml-3 text-sm text-gray-500">Loading mentors...</span>
            </div>
          ) : mentorError ? (
            <div className="text-center py-16 text-sm text-red-500">{mentorError}</div>
          ) : mentors.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-gray-200 rounded-3xl bg-gray-50/20">
              <p className="text-sm text-gray-500">No mentors yet. Add the first one above.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {mentors.map((mentor, idx) => (
                <motion.div
                  key={mentor._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.025 }}
                  className="rounded-2xl border border-gray-150 bg-white p-4 sm:p-5 hover:border-gray-200 hover:shadow-sm transition-all"
                >
                  {editMentor?._id === mentor._id ? (
                    /* Inline Edit Form */
                    <div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                        {([
                          ['name', 'Name'],
                          ['university', 'University'],
                          ['course', 'Course'],
                          ['country', 'Country'],
                          ['linkedin', 'LinkedIn'],
                        ] as const).map(([field, label]) => (
                          <div key={field}>
                            <label className="block text-[10px] font-bold uppercase text-gray-400 mb-1">{label}</label>
                            <input
                              type="text"
                              value={editMentor[field] || ''}
                              onChange={e => setEditMentor((prev: any) => ({ ...prev, [field]: e.target.value }))}
                              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none bg-white"
                            />
                          </div>
                        ))}
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-gray-400 mb-1">Status</label>
                          <select
                            value={editMentor.status}
                            onChange={e => setEditMentor((prev: any) => ({ ...prev, status: e.target.value }))}
                            className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none bg-white"
                          >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                          </select>
                        </div>
                      </div>
                      <div className="mb-3">
                        <label className="block text-[10px] font-bold uppercase text-gray-400 mb-1">Bio</label>
                        <textarea
                          value={editMentor.bio || ''}
                          onChange={e => setEditMentor((prev: any) => ({ ...prev, bio: e.target.value }))}
                          rows={2}
                          className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none bg-white resize-none"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button onClick={handleSaveEdit} className="px-4 py-1.5 text-xs font-bold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors">Save</button>
                        <button onClick={() => setEditMentor(null)} className="px-4 py-1.5 text-xs font-semibold text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    /* Read View */
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      <div className="flex items-center gap-3">
                        <img
                          src={mentor.profileImage || `https://api.dicebear.com/7.x/avataaars/svg?seed=${mentor.name}`}
                          alt={mentor.name}
                          className="h-10 w-10 rounded-full bg-gray-100 object-cover shrink-0"
                        />
                        <div>
                          <h3 className="text-sm font-bold text-gray-900">{mentor.name}</h3>
                          <p className="text-xs text-gray-500">{mentor.university} • {mentor.course}</p>
                          <p className="text-xs text-gray-400">{mentor.country}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${MENTOR_STATUS_STYLES[mentor.status]}`}>
                          {mentor.status}
                        </span>
                        {mentor.isMock && (
                          <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 border border-gray-200">
                            demo
                          </span>
                        )}

                        <button
                          onClick={() => handleToggleMentorStatus(mentor)}
                          className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title={mentor.status === 'active' ? 'Deactivate' : 'Activate'}
                        >
                          <ToggleRight className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setEditMentor({ ...mentor })}
                          className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <PenLine className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteMentor(mentor._id)}
                          disabled={deletingId === mentor._id}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          {deletingId === mentor._id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
