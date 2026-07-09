import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';
import { MapPin, Building2, BookOpen, ArrowRight, ArrowLeft, CheckCircle, Loader2 } from 'lucide-react';
import { State, District } from '../types';

const ProfileSetupWizard: React.FC = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuthStore();

  const [step, setStep] = useState(1);
  const [states, setStates] = useState<State[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [selectedStateId, setSelectedStateId] = useState<number | null>(null);
  const [selectedDistrictId, setSelectedDistrictId] = useState<number | null>(null);
  const [selectedExam, setSelectedExam] = useState<string>('');
  
  const [statesLoading, setStatesLoading] = useState(false);
  const [districtsLoading, setDistrictsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const targetExams = [
    'SSC CGL',
    'SSC CHSL',
    'Railway NTPC',
    'Banking PO',
    'BPSC',
    'Bihar Police',
    'Bihar CTET',
    'UPPSC',
    'UP Police',
    'Other'
  ];

  // Fetch states on mount
  useEffect(() => {
    const fetchStates = async () => {
      setStatesLoading(true);
      try {
        const res = await api.get('/states');
        setStates(res.data);
      } catch (err) {
        console.error("Failed to load states", err);
        setError("Could not load states list. Please try reloading.");
      } finally {
        setStatesLoading(false);
      }
    };
    fetchStates();
  }, []);

  // Fetch districts when state changes
  useEffect(() => {
    if (!selectedStateId) {
      setDistricts([]);
      setSelectedDistrictId(null);
      return;
    }

    const fetchDistricts = async () => {
      setDistrictsLoading(true);
      try {
        const res = await api.get(`/states/${selectedStateId}/districts`);
        setDistricts(res.data);
        setSelectedDistrictId(null);
      } catch (err) {
        console.error("Failed to load districts", err);
        setError("Could not load districts list.");
      } finally {
        setDistrictsLoading(false);
      }
    };
    fetchDistricts();
  }, [selectedStateId]);

  const handleNext = () => {
    if (step === 1 && !selectedStateId) {
      setError("Please select your State to continue");
      return;
    }
    if (step === 2 && !selectedDistrictId) {
      setError("Please select your District to continue");
      return;
    }
    setError('');
    setStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setError('');
    setStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    if (!selectedStateId || !selectedDistrictId || !selectedExam) {
      setError("Please complete all profile setup steps");
      return;
    }
    setError('');
    setSubmitting(true);

    try {
      const response = await api.post('/auth/onboard', {
        stateId: selectedStateId,
        districtId: selectedDistrictId,
        targetExam: selectedExam
      });

      // Update state in store
      updateUser({
        stateId: response.data.stateId,
        stateName: response.data.stateName,
        districtId: response.data.districtId,
        districtName: response.data.districtName,
        targetExam: response.data.targetExam,
        onboardingCompleted: response.data.onboardingCompleted
      });

      // Move to welcome screen
      navigate('/welcome');
    } catch (err: any) {
      console.error("Onboarding failed", err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError("Failed to save your selections. Please check all values and try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  // UI calculations
  const progressPercentage = (step / 3) * 100;
  const currentStateName = states.find(s => s.id === selectedStateId)?.name || '';
  const currentDistrictName = districts.find(d => d.id === selectedDistrictId)?.name || '';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl mx-auto w-full">
        {/* Header / Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center space-x-2 text-primary-600 font-extrabold text-2xl mb-2">
            <BookOpen className="h-7 w-7 text-primary-600" />
            <span className="bg-gradient-to-r from-primary-600 to-indigo-600 bg-clip-text text-transparent">
              PrepIQ
            </span>
          </div>
          <h2 className="text-2xl font-bold text-slate-800">
            Let's customize your learning experience
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Setting up your profile helps us personalize your mocks and leaderboards.
          </p>
        </div>

        {/* Card wrapper */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-300">
          
          {/* Progress bar */}
          <div className="w-full bg-slate-100 h-1.5">
            <div 
              className="bg-gradient-to-r from-primary-500 to-indigo-500 h-1.5 transition-all duration-500" 
              style={{ width: `${progressPercentage}%` }}
            />
          </div>

          <div className="p-8">
            {/* Step Indicators */}
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center space-x-2">
                <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${step >= 1 ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-500'}`}>1</span>
                <span className={`text-xs font-medium ${step === 1 ? 'text-slate-800' : 'text-slate-400'}`}>State</span>
              </div>
              <div className="w-12 h-px bg-slate-200" />
              <div className="flex items-center space-x-2">
                <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${step >= 2 ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-500'}`}>2</span>
                <span className={`text-xs font-medium ${step === 2 ? 'text-slate-800' : 'text-slate-400'}`}>District</span>
              </div>
              <div className="w-12 h-px bg-slate-200" />
              <div className="flex items-center space-x-2">
                <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${step >= 3 ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-500'}`}>3</span>
                <span className={`text-xs font-medium ${step === 3 ? 'text-slate-800' : 'text-slate-400'}`}>Target Exam</span>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm flex items-center">
                <span className="font-medium mr-1">Error:</span> {error}
              </div>
            )}

            {/* STEP 1: SELECT STATE */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <label className="block text-base font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                    <MapPin className="w-5 h-5 text-primary-500" /> Select your State
                  </label>
                  <p className="text-slate-500 text-xs mb-4">
                    Access state specific current affairs and your state leaderboard.
                  </p>
                  
                  {statesLoading ? (
                    <div className="flex flex-col items-center py-10">
                      <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
                      <span className="text-slate-500 text-xs mt-2">Fetching states...</span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      {states.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setSelectedStateId(s.id);
                            setError('');
                          }}
                          className={`p-4 rounded-xl border text-left font-semibold text-sm transition-all hover:border-primary-400 hover:bg-primary-50/20 ${selectedStateId === s.id ? 'border-primary-500 bg-primary-50/50 ring-2 ring-primary-100 text-primary-800' : 'border-slate-200 text-slate-700'}`}
                        >
                          {s.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STEP 2: SELECT DISTRICT */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <label className="block text-base font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                    <Building2 className="w-5 h-5 text-primary-500" /> Select your District
                  </label>
                  <p className="text-slate-500 text-xs mb-4">
                    District: Local ranks will be computed based on this. State: {currentStateName}.
                  </p>

                  {districtsLoading ? (
                    <div className="flex flex-col items-center py-10">
                      <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
                      <span className="text-slate-500 text-xs mt-2">Loading districts...</span>
                    </div>
                  ) : districts.length === 0 ? (
                    <div className="text-center py-10 text-slate-500 text-sm">
                      No districts found for {currentStateName}. Please go back and select a valid state.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3 max-h-[250px] overflow-y-auto pr-1">
                      {districts.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => {
                            setSelectedDistrictId(d.id);
                            setError('');
                          }}
                          className={`p-3 rounded-xl border text-left font-semibold text-sm transition-all hover:border-primary-400 hover:bg-primary-50/20 ${selectedDistrictId === d.id ? 'border-primary-500 bg-primary-50/50 ring-2 ring-primary-100 text-primary-800' : 'border-slate-200 text-slate-700'}`}
                        >
                          {d.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STEP 3: TARGET EXAM */}
            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <label className="block text-base font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                    <BookOpen className="w-5 h-5 text-primary-500" /> Choose Target Exam
                  </label>
                  <p className="text-slate-500 text-xs mb-4">
                    State: {currentStateName} | District: {currentDistrictName}. Pick your primary mock test objective.
                  </p>

                  <div className="grid grid-cols-2 gap-3 max-h-[250px] overflow-y-auto pr-1">
                    {targetExams.map((exam) => (
                      <button
                        key={exam}
                        type="button"
                        onClick={() => {
                          setSelectedExam(exam);
                          setError('');
                        }}
                        className={`p-3 rounded-xl border text-left font-semibold text-sm transition-all hover:border-primary-400 hover:bg-primary-50/20 ${selectedExam === exam ? 'border-primary-500 bg-primary-50/50 ring-2 ring-primary-100 text-primary-800' : 'border-slate-200 text-slate-700'}`}
                      >
                        {exam}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Nav Buttons */}
            <div className="flex justify-between items-center mt-10 pt-6 border-t border-slate-100">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors flex items-center space-x-1.5 disabled:opacity-50"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
              ) : (
                <div />
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center space-x-1.5 shadow-sm shadow-primary-100"
                >
                  <span>Next Step</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting || !selectedExam}
                  className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-700 hover:to-indigo-700 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center space-x-1.5 shadow-sm shadow-indigo-100 disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Finishing setup...</span>
                    </>
                  ) : (
                    <>
                      <span>Complete Setup</span>
                      <CheckCircle className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSetupWizard;
