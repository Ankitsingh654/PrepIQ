import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';
import { CurrentAffairs, State } from '../types';
import { useAuthStore } from '../store/authStore';
import { 
  Calendar, BookOpen, Search, Landmark, FileText, 
  Plus, Edit, Trash2, X, AlertCircle, Loader2 
} from 'lucide-react';

const StateCurrentAffairs: React.FC = () => {
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'ADMIN';

  const [articles, setArticles] = useState<CurrentAffairs[]>([]);
  const [states, setStates] = useState<State[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Filters
  const [selectedStateFilter, setSelectedStateFilter] = useState<string>(
    user?.stateId ? user.stateId.toString() : 'all'
  );

  // Form State for Admin Create/Edit Modal
  const [showModal, setShowModal] = useState(false);
  const [editingArticle, setEditingArticle] = useState<CurrentAffairs | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formIsStateSpecific, setFormIsStateSpecific] = useState(false);
  const [formStateId, setFormStateId] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch states
  useEffect(() => {
    const fetchStates = async () => {
      try {
        const response = await api.get('/states');
        setStates(response.data);
      } catch (e) {
        console.error('Failed to load states', e);
      }
    };
    fetchStates();
  }, []);

  // Fetch articles reactively
  const fetchArticles = async () => {
    setLoading(true);
    try {
      let url = '/current-affairs';
      const params: any = {};
      if (selectedStateFilter === 'all') {
        params.all = true;
      } else if (selectedStateFilter === 'national') {
        // no stateId, all = false will query isStateSpecific = false
      } else {
        params.stateId = Number(selectedStateFilter);
      }
      const response = await api.get(url, { params });
      setArticles(response.data);
    } catch (e) {
      console.error('Failed to load current affairs', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, [selectedStateFilter]);

  // Open modal for Create
  const handleCreateOpen = () => {
    setEditingArticle(null);
    setFormTitle('');
    setFormContent('');
    setFormIsStateSpecific(false);
    setFormStateId(user?.stateId ? user.stateId.toString() : '');
    setSubmitError('');
    setShowModal(true);
  };

  // Open modal for Edit
  const handleEditOpen = (article: CurrentAffairs) => {
    setEditingArticle(article);
    setFormTitle(article.title);
    setFormContent(article.content);
    setFormIsStateSpecific(article.isStateSpecific);
    setFormStateId(article.state?.id ? article.state.id.toString() : '');
    setSubmitError('');
    setShowModal(true);
  };

  // Handle Save (Create/Update)
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formContent.trim()) {
      setSubmitError('Title and Content are required.');
      return;
    }
    setSubmitting(true);
    setSubmitError('');
    try {
      const payload = {
        title: formTitle,
        content: formContent,
        isStateSpecific: formIsStateSpecific,
        stateId: formIsStateSpecific && formStateId ? Number(formStateId) : null
      };

      if (editingArticle) {
        await api.put(`/current-affairs/${editingArticle.id}`, payload);
      } else {
        await api.post('/current-affairs', payload);
      }
      setShowModal(false);
      fetchArticles();
    } catch (err: any) {
      console.error(err);
      setSubmitError(err.response?.data?.message || 'Failed to save article.');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Delete
  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this current affairs update?')) return;
    try {
      await api.delete(`/current-affairs/${id}`);
      fetchArticles();
    } catch (err) {
      console.error(err);
      alert('Failed to delete article.');
    }
  };

  // Filter articles by search query
  const filteredArticles = articles.filter(a => 
    (a.title ?? "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (a.content ?? "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />

      <main className="flex-grow max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-500 rounded-3xl p-6 sm:p-8 text-white shadow-lg mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Calendar className="w-6 h-6 text-emerald-200" />
              <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-100">Daily Digest</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">State & National Current Affairs</h1>
            <p className="text-xs sm:text-sm text-emerald-50 max-w-md">
              Stay updated with state-specific administrative, political, and general knowledge updates tailored for exams.
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={handleCreateOpen}
              className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center space-x-2 transition-all shadow-md shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Update</span>
            </button>
          )}
        </div>

        {/* Filter Toolbar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
          {/* Search bar */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search current affairs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-550 text-xs text-slate-700"
            />
          </div>

          {/* State Filter dropdown */}
          <div className="flex items-center space-x-2 w-full md:w-auto">
            <span className="text-xs text-slate-500 font-bold uppercase shrink-0">Region:</span>
            <select
              value={selectedStateFilter}
              onChange={(e) => setSelectedStateFilter(e.target.value)}
              className="w-full md:w-56 px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs text-slate-700 bg-white font-semibold"
            >
              <option value="all">All (National + State-Specific)</option>
              <option value="national">National Current Affairs Only</option>
              {states.map((s) => (
                <option key={s.id} value={s.id.toString()}>
                  {s.name} Only
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Content list */}
        {loading ? (
          <div className="p-12 flex justify-center">
            <Loader2 className="w-10 h-10 text-emerald-600 animate-spin" />
          </div>
        ) : filteredArticles.length > 0 ? (
          <div className="space-y-6">
            {filteredArticles.map((article) => (
              <div 
                key={article.id} 
                className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all relative group"
              >
                {/* Regional badge */}
                <div className="flex justify-between items-start mb-3">
                  <span className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase border ${
                    article.isStateSpecific && article.state
                      ? 'bg-indigo-50 border-indigo-100 text-indigo-700'
                      : 'bg-emerald-50 border-emerald-100 text-emerald-700'
                  }`}>
                    {article.isStateSpecific && article.state ? (
                      <span className="flex items-center">
                        <Landmark className="w-3 h-3 mr-1" />
                        {article.state.name} Specific
                      </span>
                    ) : (
                      'National Update'
                    )}
                  </span>

                  <span className="text-[10px] text-slate-400 font-semibold">
                    {new Date(article.publishedDate).toLocaleDateString(undefined, {
                      weekday: 'short',
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                  {article.title}
                </h3>
                
                <p className="text-slate-650 text-sm mt-3 leading-relaxed whitespace-pre-line">
                  {article.content}
                </p>

                {/* Admin controls */}
                {isAdmin && (
                  <div className="flex justify-end gap-3 mt-4 pt-3 border-t border-slate-100 opacity-80 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleEditOpen(article)}
                      className="p-1.5 hover:bg-slate-100 text-slate-600 hover:text-slate-800 rounded transition-colors flex items-center space-x-1 text-xs"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDelete(article.id)}
                      className="p-1.5 hover:bg-red-50 text-red-600 hover:text-red-800 rounded transition-colors flex items-center space-x-1 text-xs"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center max-w-md mx-auto shadow-sm">
            <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900">No updates found</h3>
            <p className="text-slate-550 text-xs mt-2">
              There are no current affairs articles loaded for this filter. Try selecting 'All' regions.
            </p>
          </div>
        )}

      </main>

      <Footer />

      {/* Admin Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg border border-slate-150 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center px-6 py-4 bg-slate-50 border-b border-slate-100">
              <h3 className="font-extrabold text-slate-900 text-sm">
                {editingArticle ? 'Edit Current Affairs Update' : 'New Current Affairs Update'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 text-xs font-semibold">
              {submitError && (
                <div className="p-3 bg-red-50 border border-red-100 text-red-700 rounded-xl flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <div>
                <label className="block text-slate-600 mb-1.5">Article Title</label>
                <input
                  type="text"
                  placeholder="e.g. Bihar Government Announces New Industrial Promotion Policy 2026"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1.5">Content Summary</label>
                <textarea
                  rows={6}
                  placeholder="Describe the article, news, or update detail..."
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium whitespace-pre-line"
                />
              </div>

              <div className="flex items-center space-x-2 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <input
                  type="checkbox"
                  id="isStateSpecific"
                  checked={formIsStateSpecific}
                  onChange={(e) => setFormIsStateSpecific(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 border-slate-350 focus:ring-emerald-500 rounded"
                />
                <label htmlFor="isStateSpecific" className="text-slate-700 cursor-pointer select-none">
                  Tag as State-Specific Update
                </label>
              </div>

              {formIsStateSpecific && (
                <div>
                  <label className="block text-slate-600 mb-1.5">Select Tag State</label>
                  <select
                    value={formStateId}
                    onChange={(e) => setFormStateId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  >
                    <option value="">Choose State</option>
                    {states.map((s) => (
                      <option key={s.id} value={s.id.toString()}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg disabled:opacity-50 flex items-center space-x-1"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingArticle ? 'Update' : 'Publish'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StateCurrentAffairs;
