import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../services/api';
import { Question, Quiz, Category } from '../types';
import { 
  Plus, Edit2, Trash2, ArrowLeft, Loader2, Save, 
  Search, Sparkles, ChevronLeft, ChevronRight, X, 
  AlertTriangle, CheckCircle, Download, FileText, Image, 
  FileSpreadsheet, Cpu, Filter, RefreshCw
} from 'lucide-react';
import { Link } from 'react-router-dom';

const QuestionManagement: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  
  // Pagination & Loading States
  const [loading, setLoading] = useState(true);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [totalPages, setTotalPages] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterQuiz, setFilterQuiz] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Row Selection State
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Manual Form State
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [questionText, setQuestionText] = useState('');
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');
  const [optionC, setOptionC] = useState('');
  const [optionD, setOptionD] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState('A');
  const [explanation, setExplanation] = useState('');
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [status, setStatus] = useState('PUBLISHED');
  const [categoryId, setCategoryId] = useState('');
  const [quizId, setQuizId] = useState('');
  const [error, setError] = useState('');
  const [duplicateWarnings, setDuplicateWarnings] = useState<string[]>([]);
  const [generatingExplanation, setGeneratingExplanation] = useState(false);

  // Bulk Upload state
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [uploadType, setUploadType] = useState<'csv' | 'xlsx' | 'pdf' | 'ocr'>('csv');
  const [bulkFile, setBulkFile] = useState<File | null>(null);
  const [bulkCategoryId, setBulkCategoryId] = useState('');
  const [bulkQuizId, setBulkQuizId] = useState('');
  const [bulkSuccess, setBulkSuccess] = useState('');
  const [bulkError, setBulkError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [extractedPreview, setExtractedPreview] = useState<Question[]>([]);

  // AI Generator Drawer state
  const [showAiGenerator, setShowAiGenerator] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [aiCategoryId, setAiCategoryId] = useState('');
  const [aiDifficulty, setAiDifficulty] = useState('MEDIUM');
  const [aiCount, setAiCount] = useState(5);
  const [aiQuestions, setAiQuestions] = useState<Question[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [selectedAiIndices, setSelectedAiIndices] = useState<number[]>([]);

  // Bulk Edit States
  const [bulkCategoryUpdate, setBulkCategoryUpdate] = useState('');
  const [bulkDifficultyUpdate, setBulkDifficultyUpdate] = useState('');
  const [bulkStatusUpdate, setBulkStatusUpdate] = useState('');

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

  const fetchQuestions = async () => {
    setQuestionsLoading(true);
    try {
      const response = await api.get('/questions/search', {
        params: {
          categoryId: filterCategory || undefined,
          quizId: filterQuiz || undefined,
          difficulty: filterDifficulty || undefined,
          status: filterStatus || undefined,
          query: searchQuery || undefined,
          page: currentPage,
          size: pageSize
        }
      });
      setQuestions(response.data.content);
      setTotalPages(response.data.totalPages);
      setTotalQuestions(response.data.totalElements);
    } catch (e) {
      console.error(e);
    } finally {
      setQuestionsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    fetchQuestions();
  }, [currentPage, pageSize, filterCategory, filterQuiz, filterDifficulty, filterStatus]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(0);
    fetchQuestions();
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setFilterCategory('');
    setFilterQuiz('');
    setFilterDifficulty('');
    setFilterStatus('');
    setCurrentPage(0);
  };

  // Row Selection logic
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(questions.map((q) => q.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id: number) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((x) => x !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // Edit Question Click
  const handleEditClick = (q: Question) => {
    setEditingId(q.id);
    setQuestionText(q.questionText);
    setOptionA(q.optionA);
    setOptionB(q.optionB);
    setOptionC(q.optionC);
    setOptionD(q.optionD);
    setCorrectAnswer(q.correctAnswer);
    setExplanation(q.explanation || '');
    setDifficulty(q.difficulty);
    setStatus(q.status || 'PUBLISHED');
    setCategoryId(q.categoryId.toString());
    setQuizId(q.quizId ? q.quizId.toString() : '');
    setShowForm(true);
    setError('');
    setDuplicateWarnings([]);
  };

  const handleCreateClick = () => {
    setEditingId(null);
    setQuestionText('');
    setOptionA('');
    setOptionB('');
    setOptionC('');
    setOptionD('');
    setCorrectAnswer('A');
    setExplanation('');
    setDifficulty('MEDIUM');
    setStatus('PUBLISHED');
    setCategoryId(categories[0]?.id.toString() || '');
    setQuizId('');
    setShowForm(true);
    setError('');
    setDuplicateWarnings([]);
  };

  // Save manual Question
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!questionText.trim()) {
      setError('Question text is required.');
      return;
    }
    if (!optionA.trim() || !optionB.trim() || !optionC.trim() || !optionD.trim()) {
      setError('All four options are required.');
      return;
    }
    if (!categoryId) {
      setError('Category must be selected.');
      return;
    }

    const payload = {
      questionText,
      optionA,
      optionB,
      optionC,
      optionD,
      correctAnswer,
      explanation,
      difficulty,
      status,
      categoryId: Number(categoryId),
      quizId: quizId ? Number(quizId) : null
    };

    try {
      if (editingId) {
        await api.put(`/questions/${editingId}`, payload);
      } else {
        await api.post('/questions', payload);
      }
      setShowForm(false);
      fetchQuestions();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to save question. Please verify inputs.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this question? Bookmarks and references to it will be removed.')) {
      return;
    }

    try {
      await api.delete(`/questions/${id}`);
      fetchQuestions();
      setSelectedIds(selectedIds.filter((x) => x !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete question.');
    }
  };

  // Check Duplicate on the fly
  const checkDuplicates = async () => {
    if (!questionText.trim()) return;
    try {
      const response = await api.post('/questions/check-duplicates', null, { params: { questionText } });
      const dupes = response.data.filter((q: Question) => q.id !== editingId);
      if (dupes.length > 0) {
        setDuplicateWarnings(dupes.map((d: Question) => `Similar question exists (ID: ${d.id})` + (d.quizId ? ` in Quiz ID: ${d.quizId}` : '')));
      } else {
        setDuplicateWarnings([]);
        alert('No duplicates detected for this question text!');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // AI Explanation Generator
  const generateExplanationWithAi = async () => {
    if (!editingId) {
      alert('Please save the question first to generate an explanation.');
      return;
    }
    setGeneratingExplanation(true);
    try {
      const response = await api.post(`/questions/${editingId}/generate-explanation`);
      setExplanation(response.data);
    } catch (e) {
      console.error(e);
      alert('Failed to generate explanation using AI.');
    } finally {
      setGeneratingExplanation(false);
    }
  };

  // Bulk Updates (Category, Difficulty, Status)
  const handleBulkUpdate = async (type: 'category' | 'difficulty' | 'status') => {
    if (selectedIds.length === 0) return;
    
    let params: any = { ids: selectedIds.join(',') };
    if (type === 'category' && bulkCategoryUpdate) params.categoryId = Number(bulkCategoryUpdate);
    if (type === 'difficulty' && bulkDifficultyUpdate) params.difficulty = bulkDifficultyUpdate;
    if (type === 'status' && bulkStatusUpdate) params.status = bulkStatusUpdate;

    try {
      await api.post('/questions/bulk-update', null, { params });
      setSelectedIds([]);
      setBulkCategoryUpdate('');
      setBulkDifficultyUpdate('');
      setBulkStatusUpdate('');
      fetchQuestions();
      alert('Selected questions updated successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to apply bulk update.');
    }
  };

  // Bulk Delete
  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} selected questions?`)) {
      return;
    }

    try {
      await Promise.all(selectedIds.map((id) => api.delete(`/questions/${id}`)));
      setSelectedIds([]);
      fetchQuestions();
      alert('Questions deleted successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to complete bulk delete.');
    }
  };

  // Bulk Export to CSV/Excel
  const handleBulkExport = (format: 'csv' | 'xlsx') => {
    const idsString = selectedIds.length > 0 ? selectedIds.join(',') : '';
    const exportUrl = `${api.defaults.baseURL}/questions/export?format=${format}` + 
      (filterCategory ? `&categoryId=${filterCategory}` : '') +
      (filterQuiz ? `&quizId=${filterQuiz}` : '') +
      (filterDifficulty ? `&difficulty=${filterDifficulty}` : '') +
      (filterStatus ? `&status=${filterStatus}` : '') +
      (searchQuery ? `&query=${encodeURIComponent(searchQuery)}` : '');

    // Trigger download
    window.open(exportUrl, '_blank');
  };

  // Document extraction & Upload
  const handleBulkUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBulkError('');
    setBulkSuccess('');
    setExtractedPreview([]);

    if (!bulkFile) {
      setBulkError('Please select a file to upload.');
      return;
    }

    const formData = new FormData();
    formData.append('file', bulkFile);

    setUploading(true);
    try {
      if (uploadType === 'pdf') {
        const response = await api.post('/questions/extract-pdf', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        setExtractedPreview(response.data);
        setBulkSuccess(`Successfully extracted ${response.data.length} drafts from PDF. Review and save below.`);
      } else if (uploadType === 'ocr') {
        const response = await api.post('/questions/extract-ocr', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        setExtractedPreview(response.data);
        setBulkSuccess(`Successfully extracted scan from OCR. Review and save below.`);
      } else {
        // Excel / CSV standard upload
        if (!bulkCategoryId) {
          setBulkError('Please select an Exam Category.');
          setUploading(false);
          return;
        }
        formData.append('categoryId', bulkCategoryId);
        if (bulkQuizId) {
          formData.append('quizId', bulkQuizId);
        }

        const response = await api.post('/questions/bulk-upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        setBulkSuccess(`Successfully uploaded ${response.data.length} questions into the question pool!`);
        setBulkFile(null);
        setBulkCategoryId('');
        setBulkQuizId('');
        fetchQuestions();
      }
    } catch (err: any) {
      console.error(err);
      setBulkError(err.response?.data?.message || 'Failed to complete document upload.');
    } finally {
      setUploading(false);
    }
  };

  // Save parsed drafts from PDF/OCR preview
  const handleSaveExtractedDrafts = async () => {
    if (extractedPreview.length === 0) return;
    if (!bulkCategoryId) {
      alert('Please select an Exam Category first to import these questions.');
      return;
    }

    setUploading(true);
    try {
      await Promise.all(extractedPreview.map((q) => {
        return api.post('/questions', {
          ...q,
          categoryId: Number(bulkCategoryId),
          quizId: bulkQuizId ? Number(bulkQuizId) : null,
          status: 'DRAFT'
        });
      }));

      setBulkSuccess(`Successfully imported ${extractedPreview.length} questions as DRAFT!`);
      setExtractedPreview([]);
      setBulkFile(null);
      setBulkCategoryId('');
      setBulkQuizId('');
      fetchQuestions();
    } catch (e) {
      console.error(e);
      alert('Failed to save some extracted questions.');
    } finally {
      setUploading(false);
    }
  };

  // AI Generator Submit
  const handleAiGenerateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiCategoryId) {
      alert('Please select an Exam Category.');
      return;
    }

    setAiLoading(true);
    setAiQuestions([]);
    try {
      const response = await api.post('/questions/generate-ai', null, {
        params: {
          categoryId: Number(aiCategoryId),
          difficulty: aiDifficulty,
          topic: aiTopic,
          count: aiCount
        }
      });
      setAiQuestions(response.data);
      setSelectedAiIndices(response.data.map((_: any, idx: number) => idx)); // auto select all
    } catch (err) {
      console.error(err);
      alert('Failed to generate questions using PrepIQ AI.');
    } finally {
      setAiLoading(false);
    }
  };

  // Import AI questions
  const handleImportAiQuestions = async () => {
    const selectedDrafts = aiQuestions.filter((_, idx) => selectedAiIndices.includes(idx));
    if (selectedDrafts.length === 0) return;

    setAiLoading(true);
    try {
      await Promise.all(selectedDrafts.map((q) => {
        return api.post('/questions', {
          ...q,
          categoryId: Number(aiCategoryId),
          status: 'DRAFT'
        });
      }));

      alert(`Successfully imported ${selectedDrafts.length} AI-generated questions into drafts!`);
      setAiQuestions([]);
      setShowAiGenerator(false);
      fetchQuestions();
    } catch (e) {
      console.error(e);
      alert('Failed to save generated AI drafts.');
    } finally {
      setAiLoading(false);
    }
  };

  const toggleSelectAiIndex = (index: number) => {
    if (selectedAiIndices.includes(index)) {
      setSelectedAiIndices(selectedAiIndices.filter((i) => i !== index));
    } else {
      setSelectedAiIndices([...selectedAiIndices, index]);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-3">
            <Link to="/admin" className="p-2 border border-slate-200 rounded-lg text-slate-500 hover:text-slate-800 bg-white shadow-sm transition-all">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-2xl font-black text-slate-900">Advanced Question Bank</h1>
              <p className="text-slate-500 text-xs mt-0.5">Control the central exam repository of 100,000+ questions using bulk and AI tools.</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => {
                setShowBulkUpload(!showBulkUpload);
                setShowAiGenerator(false);
                setShowForm(false);
              }}
              className="px-3.5 py-2.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 shadow-sm"
            >
              <FileSpreadsheet className="w-4 h-4 text-slate-400" />
              <span>Import Document</span>
            </button>

            <Link
              to="/admin/ai-generate"
              className="px-3.5 py-2.5 bg-indigo-50 border border-indigo-150 text-indigo-700 hover:bg-indigo-100 rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-indigo-500" />
              <span>AI Question Gen</span>
            </Link>

            <button
              onClick={() => {
                setShowForm(true);
                setShowBulkUpload(false);
                setShowAiGenerator(false);
                handleCreateClick();
              }}
              className="px-3.5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add Question</span>
            </button>
          </div>
        </div>

        {/* Dynamic Filters Form */}
        <form onSubmit={handleSearchSubmit} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm mb-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 h-4 text-slate-400" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search question text..."
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 bg-slate-50/50"
              />
            </div>

            <div>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id.toString()}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <select
                value={filterQuiz}
                onChange={(e) => setFilterQuiz(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
              >
                <option value="">All Quizzes</option>
                {quizzes.map((q) => (
                  <option key={q.id} value={q.id.toString()}>{q.title}</option>
                ))}
              </select>
            </div>

            <div>
              <select
                value={filterDifficulty}
                onChange={(e) => setFilterDifficulty(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
              >
                <option value="">All Difficulties</option>
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </div>

            <div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
              >
                <option value="">All Statuses</option>
                <option value="DRAFT">Draft</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="PUBLISHED">Published</option>
              </select>
            </div>
          </div>

          <div className="flex justify-between items-center pt-3 border-t border-slate-100">
            <div className="text-xs text-slate-400 font-medium">
              Active Filters: {((filterCategory ? 1 : 0) + (filterQuiz ? 1 : 0) + (filterDifficulty ? 1 : 0) + (filterStatus ? 1 : 0) + (searchQuery ? 1 : 0))}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-3.5 py-1.5 border border-slate-200 text-slate-650 hover:bg-slate-50 rounded-lg text-xs font-bold transition-all shadow-sm"
              >
                Reset Filters
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center space-x-1"
              >
                <Filter className="w-3.5 h-3.5" />
                <span>Apply Search</span>
              </button>
            </div>
          </div>
        </form>

        {/* AI Generator Drawer */}
        {showAiGenerator && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-md mb-8 transition-all relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4">
              <button onClick={() => setShowAiGenerator(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <h3 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-1.5">
              <Sparkles className="w-5 h-5 text-indigo-500" />
              <span>AI Question Generator</span>
            </h3>
            <p className="text-xs text-slate-400 mb-5">Input target topics to generate and review draft questions automatically.</p>

            <form onSubmit={handleAiGenerateSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
              <div>
                <label className="block text-xs font-bold text-slate-700">Topic / Domain</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ancient Indian History, Algebra"
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  className="w-full mt-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">Target Category</label>
                <select
                  required
                  value={aiCategoryId}
                  onChange={(e) => setAiCategoryId(e.target.value)}
                  className="w-full mt-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id.toString()}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">Difficulty</label>
                <select
                  value={aiDifficulty}
                  onChange={(e) => setAiDifficulty(e.target.value)}
                  className="w-full mt-1.5 px-3 py-2.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                >
                  <option value="EASY">Easy</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HARD">Hard</option>
                </select>
              </div>

              <div className="flex gap-3 items-end">
                <div className="flex-grow">
                  <label className="block text-xs font-bold text-slate-700">Quantity</label>
                  <input
                    type="number"
                    min={1}
                    max={150}
                    value={aiCount}
                    onChange={(e) => setAiCount(Number(e.target.value))}
                    className="w-full mt-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={aiLoading}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-705 text-white rounded-lg text-xs font-bold shadow-sm transition-all disabled:opacity-40"
                >
                  {aiLoading ? 'Generating...' : 'Generate'}
                </button>
              </div>
            </form>

            {aiQuestions.length > 0 && (
              <div className="border-t border-slate-100 pt-6">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-bold text-sm text-slate-900">Generated Draft Previews ({aiQuestions.length})</h4>
                  <button
                    onClick={handleImportAiQuestions}
                    disabled={aiLoading || selectedAiIndices.length === 0}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold disabled:opacity-40"
                  >
                    Import Selected ({selectedAiIndices.length}) as Drafts
                  </button>
                </div>

                <div className="max-h-60 overflow-y-auto space-y-3.5 border border-slate-100 rounded-xl p-4 bg-slate-50/30">
                  {aiQuestions.map((q, idx) => (
                    <div key={idx} className="flex gap-3 p-3 bg-white border border-slate-200 rounded-xl">
                      <input
                        type="checkbox"
                        checked={selectedAiIndices.includes(idx)}
                        onChange={() => toggleSelectAiIndex(idx)}
                        className="mt-1"
                      />
                      <div className="text-xs space-y-1.5 flex-grow">
                        <p className="font-bold text-slate-900">{q.questionText}</p>
                        <div className="grid grid-cols-2 gap-2 text-slate-500 pl-2">
                          <p>A. {q.optionA}</p>
                          <p>B. {q.optionB}</p>
                          <p>C. {q.optionC}</p>
                          <p>D. {q.optionD}</p>
                        </div>
                        <p className="text-emerald-700 font-bold font-mono">Answer: {q.correctAnswer}</p>
                        <p className="text-slate-400 italic">Explanation: {q.explanation}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Bulk Upload Drawer */}
        {showBulkUpload && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-md mb-8 transition-all relative">
            <div className="absolute top-0 right-0 p-4">
              <button onClick={() => setShowBulkUpload(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-1.5">
              <FileSpreadsheet className="w-5 h-5 text-slate-400" />
              <span>Document Extraction & Bulk Import</span>
            </h3>

            <div className="flex gap-4 border-b border-slate-100 pb-3 mb-5 text-xs font-bold text-slate-400">
              <button 
                type="button" 
                onClick={() => { setUploadType('csv'); setExtractedPreview([]); setBulkSuccess(''); }}
                className={`pb-2 border-b-2 ${uploadType === 'csv' ? 'border-primary-600 text-slate-900' : 'border-transparent'}`}
              >
                CSV Upload
              </button>
              <button 
                type="button" 
                onClick={() => { setUploadType('xlsx'); setExtractedPreview([]); setBulkSuccess(''); }}
                className={`pb-2 border-b-2 ${uploadType === 'xlsx' ? 'border-primary-600 text-slate-900' : 'border-transparent'}`}
              >
                Excel Sheet
              </button>
              <button 
                type="button" 
                onClick={() => { setUploadType('pdf'); setExtractedPreview([]); setBulkSuccess(''); }}
                className={`pb-2 border-b-2 ${uploadType === 'pdf' ? 'border-primary-600 text-slate-900' : 'border-transparent'}`}
              >
                PDF Extractor
              </button>
              <button 
                type="button" 
                onClick={() => { setUploadType('ocr'); setExtractedPreview([]); setBulkSuccess(''); }}
                className={`pb-2 border-b-2 ${uploadType === 'ocr' ? 'border-primary-600 text-slate-900' : 'border-transparent'}`}
              >
                OCR Scan Image
              </button>
            </div>

            {bulkError && <p className="mb-4 text-xs font-semibold text-red-655 bg-red-50 p-3 rounded-lg border border-red-100">{bulkError}</p>}
            {bulkSuccess && <p className="mb-4 text-xs font-semibold text-emerald-700 bg-emerald-50 p-3 rounded-lg border border-emerald-100">{bulkSuccess}</p>}

            <form onSubmit={handleBulkUploadSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700">Exam Category Target</label>
                  <select
                    value={bulkCategoryId}
                    onChange={(e) => setBulkCategoryId(e.target.value)}
                    required
                    className="w-full mt-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id.toString()}>{c.name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-slate-700">Target Mock Quiz (Optional)</label>
                  <select
                    value={bulkQuizId}
                    onChange={(e) => setBulkQuizId(e.target.value)}
                    className="w-full mt-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                  >
                    <option value="">No Quiz (Practice Pool Only)</option>
                    {quizzes.map((q) => (
                      <option key={q.id} value={q.id.toString()}>{q.title}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col justify-end">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Select Document</label>
                  <input
                    type="file"
                    required
                    accept={
                      uploadType === 'csv' ? '.csv' :
                      uploadType === 'xlsx' ? '.xlsx' :
                      uploadType === 'pdf' ? '.pdf' : 'image/*'
                    }
                    onChange={(e) => setBulkFile(e.target.files?.[0] || null)}
                    className="text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                  />
                </div>
              </div>

              {uploadType === 'csv' || uploadType === 'xlsx' ? (
                <div className="text-[10px] text-slate-450 border border-slate-100 p-2.5 rounded-lg font-mono">
                  Format Header Columns: questionText, optionA, optionB, optionC, optionD, correctAnswer, explanation, difficulty, status
                </div>
              ) : null}

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowBulkUpload(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-655 hover:bg-slate-50 rounded-lg text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-bold shadow-sm inline-flex items-center space-x-1 disabled:opacity-40"
                >
                  {uploading ? 'Extracting File...' : 'Extract & Parse'}
                </button>
              </div>
            </form>

            {extractedPreview.length > 0 && (
              <div className="border-t border-slate-100 pt-6 mt-6">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-bold text-sm text-slate-900">Extracted PDF/OCR Question Preview ({extractedPreview.length})</h4>
                  <button
                    onClick={handleSaveExtractedDrafts}
                    disabled={uploading}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold"
                  >
                    Bulk Save to Category
                  </button>
                </div>

                <div className="max-h-60 overflow-y-auto space-y-3.5 border border-slate-100 rounded-xl p-4 bg-slate-50/30">
                  {extractedPreview.map((q, idx) => (
                    <div key={idx} className="p-3 bg-white border border-slate-200 rounded-xl text-xs space-y-1.5">
                      <p className="font-bold text-slate-900">{q.questionText}</p>
                      <div className="grid grid-cols-2 gap-2 text-slate-500 pl-2">
                        <p>A. {q.optionA}</p>
                        <p>B. {q.optionB}</p>
                        <p>C. {q.optionC}</p>
                        <p>D. {q.optionD}</p>
                      </div>
                      <p className="text-emerald-700 font-bold font-mono">Answer: {q.correctAnswer}</p>
                      <p className="text-slate-400 italic">Explanation: {q.explanation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Manual Question Form */}
        {showForm && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-md mb-8">
            <h3 className="text-lg font-bold text-slate-900 mb-4">
              {editingId ? 'Edit Question Details' : 'Add New Question to Bank'}
            </h3>
            
            {error && <p className="mb-4 text-xs font-semibold text-red-655 bg-red-50 p-3 rounded-lg border border-red-100">{error}</p>}
            {duplicateWarnings.length > 0 && (
              <div className="mb-4 text-xs font-semibold text-amber-700 bg-amber-50 p-3 rounded-lg border border-amber-100 space-y-1">
                <p className="font-bold flex items-center gap-1"><AlertTriangle className="w-4 h-4 text-amber-500" /> Duplicate Warnings Detected:</p>
                {duplicateWarnings.map((w, idx) => <p key={idx}>&bull; {w}</p>)}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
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
                
                <div>
                  <label className="block text-sm font-semibold text-slate-700">Mock Quiz (Optional)</label>
                  <select
                    value={quizId}
                    onChange={(e) => setQuizId(e.target.value)}
                    className="w-full mt-1 px-4 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm bg-white"
                  >
                    <option value="">No Quiz (Practice Pool Only)</option>
                    {quizzes.map((q) => (
                      <option key={q.id} value={q.id.toString()}>{q.title}</option>
                    ))}
                  </select>
                </div>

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
                  <label className="block text-sm font-semibold text-slate-700">Workflow Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full mt-1 px-4 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm bg-white"
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="UNDER_REVIEW">Under Review</option>
                    <option value="PUBLISHED">Published</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center">
                  <label className="block text-sm font-semibold text-slate-700">Question Text</label>
                  <button
                    type="button"
                    onClick={checkDuplicates}
                    className="text-xs font-bold text-indigo-650 hover:underline inline-flex items-center gap-1"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Check Duplicates</span>
                  </button>
                </div>
                <textarea
                  rows={2}
                  required
                  placeholder="Type question content..."
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  className="w-full mt-1 px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                ></textarea>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700">Option A</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter Option A"
                    value={optionA}
                    onChange={(e) => setOptionA(e.target.value)}
                    className="w-full mt-1 px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700">Option B</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter Option B"
                    value={optionB}
                    onChange={(e) => setOptionB(e.target.value)}
                    className="w-full mt-1 px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700">Option C</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter Option C"
                    value={optionC}
                    onChange={(e) => setOptionC(e.target.value)}
                    className="w-full mt-1 px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700">Option D</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter Option D"
                    value={optionD}
                    onChange={(e) => setOptionD(e.target.value)}
                    className="w-full mt-1 px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700">Correct Answer</label>
                  <select
                    value={correctAnswer}
                    onChange={(e) => setCorrectAnswer(e.target.value)}
                    className="w-full mt-1 px-4 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm bg-white"
                  >
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                    <option value="D">D</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center">
                  <label className="block text-sm font-semibold text-slate-700">Explanation & Vetted Solution</label>
                  {editingId && (
                    <button
                      type="button"
                      disabled={generatingExplanation}
                      onClick={generateExplanationWithAi}
                      className="text-xs font-bold text-indigo-650 hover:underline flex items-center gap-1 disabled:opacity-40"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{generatingExplanation ? 'AI Explaining...' : 'Generate with AI'}</span>
                    </button>
                  )}
                </div>
                <textarea
                  rows={3}
                  placeholder="Provide detailed explanation to guide students..."
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  className="w-full mt-1 px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                ></textarea>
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
                  className="px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-bold shadow-sm inline-flex items-center space-x-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Save Question</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Bulk Action Controls Bar */}
        {selectedIds.length > 0 && (
          <div className="bg-slate-900 text-white rounded-xl p-4 mb-6 shadow-md flex flex-col md:flex-row gap-4 justify-between items-center animate-pulse">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full"></span>
              <p className="text-xs font-bold">{selectedIds.length} questions selected</p>
            </div>

            <div className="flex flex-wrap gap-2.5 items-center">
              <div>
                <select
                  value={bulkCategoryUpdate}
                  onChange={(e) => setBulkCategoryUpdate(e.target.value)}
                  className="px-2 py-1.5 rounded bg-slate-800 text-white text-xs border border-slate-700 focus:outline-none"
                >
                  <option value="">Move Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                {bulkCategoryUpdate && (
                  <button onClick={() => handleBulkUpdate('category')} className="ml-1.5 px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded">
                    Apply
                  </button>
                )}
              </div>

              <div>
                <select
                  value={bulkDifficultyUpdate}
                  onChange={(e) => setBulkDifficultyUpdate(e.target.value)}
                  className="px-2 py-1.5 rounded bg-slate-800 text-white text-xs border border-slate-700 focus:outline-none"
                >
                  <option value="">Set Difficulty</option>
                  <option value="EASY">Easy</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HARD">Hard</option>
                </select>
                {bulkDifficultyUpdate && (
                  <button onClick={() => handleBulkUpdate('difficulty')} className="ml-1.5 px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded">
                    Apply
                  </button>
                )}
              </div>

              <div>
                <select
                  value={bulkStatusUpdate}
                  onChange={(e) => setBulkStatusUpdate(e.target.value)}
                  className="px-2 py-1.5 rounded bg-slate-800 text-white text-xs border border-slate-700 focus:outline-none"
                >
                  <option value="">Set Status</option>
                  <option value="DRAFT">Draft</option>
                  <option value="UNDER_REVIEW">Under Review</option>
                  <option value="PUBLISHED">Published</option>
                </select>
                {bulkStatusUpdate && (
                  <button onClick={() => handleBulkUpdate('status')} className="ml-1.5 px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded">
                    Apply
                  </button>
                )}
              </div>

              <div className="h-6 w-px bg-slate-800 hidden md:block"></div>

              <button
                onClick={() => handleBulkExport('csv')}
                className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 rounded text-xs font-bold flex items-center space-x-1 border border-slate-700"
              >
                <Download className="w-3.5 h-3.5 text-slate-400" />
                <span>Export CSV</span>
              </button>

              <button
                onClick={() => handleBulkExport('xlsx')}
                className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 rounded text-xs font-bold flex items-center space-x-1 border border-slate-700"
              >
                <Download className="w-3.5 h-3.5 text-slate-400" />
                <span>Export Excel</span>
              </button>

              <button
                onClick={handleBulkDelete}
                className="px-3 py-1.5 bg-red-650 hover:bg-red-700 text-white text-xs font-bold rounded flex items-center space-x-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>

              <button
                onClick={() => setSelectedIds([])}
                className="px-2.5 py-1.5 bg-slate-850 hover:bg-slate-800 rounded text-xs font-medium border border-transparent"
              >
                Clear Selection
              </button>
            </div>
          </div>
        )}

        {/* Global Questions List */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          {questionsLoading ? (
            <div className="p-16 flex justify-center">
              <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
            </div>
          ) : questions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 text-sm">
                <thead className="bg-slate-50 text-slate-550 font-bold text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4 text-left">
                      <input 
                        type="checkbox" 
                        onChange={handleSelectAll} 
                        checked={questions.length > 0 && selectedIds.length === questions.length}
                        className="rounded"
                      />
                    </th>
                    <th className="px-4 py-4 text-left">Question Text</th>
                    <th className="px-4 py-4 text-left">Category / Quiz</th>
                    <th className="px-4 py-4 text-left">Difficulty</th>
                    <th className="px-4 py-4 text-left">Workflow</th>
                    <th className="px-4 py-4 text-center">Correct</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {questions.map((q) => (
                    <tr key={q.id} className="hover:bg-slate-50/40 transition-colors">
                      <td className="px-6 py-4">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(q.id)}
                          onChange={() => handleSelectRow(q.id)}
                          className="rounded"
                        />
                      </td>
                      <td className="px-4 py-4 font-bold text-slate-900 max-w-md">
                        <p className="truncate" title={q.questionText}>{q.questionText}</p>
                        {q.explanation ? (
                          <p className="text-[10px] font-normal text-slate-400 mt-1 truncate" title={q.explanation}>
                            💡 {q.explanation}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-500">
                        <span className="font-semibold">{q.categoryName}</span>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {q.quizId ? `Quiz ID: ${q.quizId}` : 'Practice pool'}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          q.difficulty === 'HARD' ? 'bg-red-50 text-red-700' :
                          q.difficulty === 'MEDIUM' ? 'bg-blue-50 text-blue-750' : 'bg-emerald-50 text-emerald-700'
                        }`}>
                          {q.difficulty}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-xs">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          q.status === 'DRAFT' ? 'bg-amber-50 text-amber-700' :
                          q.status === 'UNDER_REVIEW' ? 'bg-orange-50 text-orange-700' : 'bg-emerald-50 text-emerald-700'
                        }`}>
                          {q.status || 'PUBLISHED'}
                        </span>
                      </td>
                      <td className="px-4 py-4 font-black text-emerald-600 text-center font-mono">{q.correctAnswer}</td>
                      <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => handleEditClick(q)}
                          className="p-1.5 border border-slate-200 rounded-lg bg-white hover:bg-slate-50 text-slate-500 shadow-sm transition-all"
                          title="Edit Question Details"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(q.id)}
                          className="p-1.5 border border-slate-200 rounded-lg bg-white hover:bg-red-50 text-slate-500 hover:text-red-600 shadow-sm transition-all"
                          title="Delete Question"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-16 text-center text-slate-400">No questions found matching your filter criteria.</div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-between items-center p-4 bg-slate-50 border-t border-slate-100 text-xs font-bold text-slate-655">
              <div className="flex items-center space-x-2">
                <span>Show</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(0);
                  }}
                  className="px-2 py-1 border border-slate-200 rounded bg-white"
                >
                  <option value="10">10</option>
                  <option value="20">20</option>
                  <option value="50">50</option>
                  <option value="100">100</option>
                </select>
                <span>of {totalQuestions} questions</span>
              </div>

              <div className="flex items-center space-x-1">
                <button
                  disabled={currentPage === 0}
                  onClick={() => setCurrentPage(currentPage - 1)}
                  className="p-2 border border-slate-200 rounded bg-white hover:bg-slate-100 disabled:opacity-40 shadow-sm"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="px-3">Page {currentPage + 1} of {totalPages}</span>
                <button
                  disabled={currentPage === totalPages - 1}
                  onClick={() => setCurrentPage(currentPage + 1)}
                  className="p-2 border border-slate-200 rounded bg-white hover:bg-slate-100 disabled:opacity-40 shadow-sm"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

      </main>

      <Footer />
    </div>
  );
};

export default QuestionManagement;
