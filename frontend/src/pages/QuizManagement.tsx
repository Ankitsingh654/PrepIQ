import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';
import { Quiz, Category } from '../types';
import { Plus, Edit2, Trash2, ArrowLeft, Loader2, Save, Copy, FileSpreadsheet, X, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const QuizManagement: React.FC = () => {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [positiveMarks, setPositiveMarks] = useState(2.0);
  const [negativeMarks, setNegativeMarks] = useState(0.5);
  const [error, setError] = useState('');

  // Bulk Upload State
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [bulkFile, setBulkFile] = useState<File | null>(null);
  const [bulkSuccess, setBulkSuccess] = useState('');
  const [bulkError, setBulkError] = useState('');
  const [uploading, setUploading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [quizzesRes, categoriesRes] = await Promise.all([
        api.get('/quizzes'),
        api.get('/categories')
      ]);
      setQuizzes(quizzesRes.data);
      setCategories(categoriesRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleEditClick = (quiz: Quiz) => {
    setEditingId(quiz.id);
    setTitle(quiz.title);
    setDescription(quiz.description || '');
    setCategoryId(quiz.categoryId.toString());
    setDifficulty(quiz.difficulty);
    setDurationMinutes(quiz.durationMinutes);
    setPositiveMarks(quiz.positiveMarks);
    setNegativeMarks(quiz.negativeMarks);
    setShowForm(true);
    setShowBulkUpload(false);
    setError('');
  };

  const handleCreateClick = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setCategoryId(categories[0]?.id.toString() || '');
    setDifficulty('MEDIUM');
    setDurationMinutes(15);
    setPositiveMarks(2.0);
    setNegativeMarks(0.5);
    setShowForm(true);
    setShowBulkUpload(false);
    setError('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Quiz title is required.');
      return;
    }
    if (!categoryId) {
      setError('Category must be selected.');
      return;
    }

    const payload = {
      title,
      description,
      categoryId: Number(categoryId),
      difficulty,
      durationMinutes: Number(durationMinutes),
      positiveMarks: Number(positiveMarks),
      negativeMarks: Number(negativeMarks)
    };

    try {
      if (editingId) {
        await api.put(`/quizzes/${editingId}`, payload);
      } else {
        await api.post('/quizzes', payload);
      }
      setShowForm(false);
      fetchData();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to save quiz. Please verify inputs.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this quiz? Associated results and attempts will be permanently cleared.')) {
      return;
    }

    try {
      await api.delete(`/quizzes/${id}`);
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Failed to delete quiz.');
    }
  };

  // Clone quiz action
  const handleClone = async (id: number) => {
    if (!window.confirm('Are you sure you want to clone this quiz and all its questions?')) {
      return;
    }

    try {
      const response = await api.post(`/quizzes/${id}/clone`);
      fetchData();
      alert(`Quiz cloned successfully! New Quiz: "${response.data.title}"`);
    } catch (e) {
      console.error(e);
      alert('Failed to clone quiz.');
    }
  };

  // Bulk Quiz Import handler
  const handleBulkUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setBulkError('');
    setBulkSuccess('');

    if (!bulkFile) {
      setBulkError('Please select a CSV or Excel file.');
      return;
    }

    const formData = new FormData();
    formData.append('file', bulkFile);

    setUploading(true);
    try {
      const response = await api.post('/quizzes/bulk-upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setBulkSuccess(`Successfully bulk created ${response.data.length} quizzes!`);
      setBulkFile(null);
      fetchData();
    } catch (err: any) {
      console.error(err);
      setBulkError(err.response?.data?.message || 'Failed to bulk import quizzes.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />

      <main className="flex-grow max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-3">
            <Link to="/admin" className="p-2 border border-slate-200 rounded-lg text-slate-505 hover:text-slate-800 bg-white shadow-sm">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-2xl font-black text-slate-900">Manage Mock Quizzes</h1>
              <p className="text-slate-500 text-xs mt-0.5">Configure mock exams, timers, cloning, and mark formulas.</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => {
                setShowBulkUpload(!showBulkUpload);
                setShowForm(false);
                setBulkError('');
                setBulkSuccess('');
              }}
              className="px-4 py-2.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 shadow-sm"
            >
              <FileSpreadsheet className="w-4 h-4 text-slate-400" />
              <span>Bulk Import</span>
            </button>

            <button
              onClick={handleCreateClick}
              className="px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>New Mock Quiz</span>
            </button>
          </div>
        </div>

        {/* Bulk Upload Form */}
        {showBulkUpload && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-md mb-8 relative">
            <div className="absolute top-0 right-0 p-4">
              <button onClick={() => setShowBulkUpload(false)} className="text-slate-400 hover:text-slate-750">
                <X className="w-4 h-4" />
              </button>
            </div>

            <h3 className="text-lg font-bold text-slate-900 mb-2">Bulk Import Mock Quizzes</h3>
            <p className="text-xs text-slate-450 mb-4">
              Upload a `.csv` or `.xlsx` file. Columns must match exactly: <br />
              <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-slate-700 text-[10px]">
                title,description,categoryNameOrId,difficulty,durationMinutes,positiveMarks,negativeMarks
              </code>
            </p>

            {bulkError && <p className="mb-4 text-xs font-semibold text-red-655 bg-red-50 p-3 rounded-lg border border-red-100">{bulkError}</p>}
            {bulkSuccess && <p className="mb-4 text-xs font-semibold text-emerald-700 bg-emerald-50 p-3 rounded-lg border border-emerald-100">{bulkSuccess}</p>}

            <form onSubmit={handleBulkUpload} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Select Sheet File</label>
                <input
                  type="file"
                  accept=".csv,.xlsx"
                  required
                  onChange={(e) => setBulkFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowBulkUpload(false)}
                  className="px-4 py-2 border border-slate-205 text-slate-655 hover:bg-slate-50 rounded-lg text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-bold shadow-sm inline-flex items-center space-x-1 disabled:opacity-40"
                >
                  {uploading ? 'Importing...' : 'Upload File'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Form Modal/Card */}
        {showForm && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-md mb-8">
            <h3 className="text-lg font-bold text-slate-900 mb-4">
              {editingId ? 'Edit Quiz Config' : 'Create New Mock Quiz'}
            </h3>
            
            {error && <p className="mb-4 text-xs font-semibold text-red-655 bg-red-50 p-3 rounded-lg border border-red-100">{error}</p>}
            
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700">Quiz Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SSC CGL General Studies Mock - 1"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full mt-1 px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-slate-700">Exam Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full mt-1 px-4 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm bg-white"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id.toString()}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700">Description</label>
                <textarea
                  rows={2}
                  placeholder="Summarize what this quiz tests..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full mt-1 px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                ></textarea>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700">Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full mt-1 px-4 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm bg-white"
                  >
                    <option value="EASY">Easy</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HARD">Hard</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-slate-700">Duration (Minutes)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full mt-1 px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700">Positive Marks</label>
                  <input
                    type="number"
                    required
                    step="0.1"
                    min="0"
                    value={positiveMarks}
                    onChange={(e) => setPositiveMarks(Number(e.target.value))}
                    className="w-full mt-1 px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700">Negative Marks</label>
                  <input
                    type="number"
                    required
                    step="0.1"
                    min="0"
                    value={negativeMarks}
                    onChange={(e) => setNegativeMarks(Number(e.target.value))}
                    className="w-full mt-1 px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-655 hover:bg-slate-50 rounded-lg text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-primary-600 hover:bg-primary-750 text-white rounded-lg text-xs font-bold shadow-sm inline-flex items-center space-x-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Save Mock Quiz</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Quizzes Table */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 flex justify-center">
              <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
            </div>
          ) : quizzes.length > 0 ? (
            <table className="min-w-full divide-y divide-slate-100 text-sm">
              <thead className="bg-slate-50 text-slate-500 font-semibold text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4 text-left">Quiz Title</th>
                  <th className="px-6 py-4 text-left">Category</th>
                  <th className="px-6 py-4 text-left">Difficulty</th>
                  <th className="px-6 py-4 text-left">Questions</th>
                  <th className="px-6 py-4 text-left">Marks Scheme</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {quizzes.map((quiz) => (
                  <tr key={quiz.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-900">{quiz.title}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-bold border border-slate-205">
                        {quiz.categoryName}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-bold uppercase text-slate-550">{quiz.difficulty}</td>
                    <td className="px-6 py-4 font-semibold text-slate-700">{quiz.questionCount} Qs ({quiz.durationMinutes}m)</td>
                    <td className="px-6 py-4 text-slate-505 text-xs">+{quiz.positiveMarks} / -{quiz.negativeMarks}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => handleClone(quiz.id)}
                        className="p-1.5 border border-slate-200 rounded bg-white hover:bg-slate-50 text-slate-500 transition-colors shadow-sm"
                        title="Clone Quiz & Questions"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleEditClick(quiz)}
                        className="p-1.5 border border-slate-200 rounded bg-white hover:bg-slate-50 text-slate-505 transition-colors shadow-sm"
                        title="Edit Quiz"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(quiz.id)}
                        className="p-1.5 border border-slate-200 rounded bg-white hover:bg-red-50 text-slate-550 hover:text-red-600 transition-colors shadow-sm"
                        title="Delete Quiz"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-12 text-center text-slate-400">No mock exams exist in the database.</div>
          )}
        </div>

      </main>

      <Footer />
    </div>
  );
};

export default QuizManagement;
