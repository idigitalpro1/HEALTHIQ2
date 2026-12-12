import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import BodyMap from './BodyMap';
import { doctors, regionSymptoms, calculateDoctorMatch, Doctor, Symptom } from '../data';
import DoctorModal from './DoctorModal';
import VoiceSymptomDictator from './VoiceSymptomDictator';
import { 
  ChevronRight, Star, Calendar, ArrowRight, Activity, Stethoscope, 
  Brain, Heart, Bone, CheckSquare, Square, Sparkles, Filter, RotateCcw,
  MapPin, Clock, Award, ShieldAlert, Check, Mic
} from 'lucide-react';

const regionInsights: Record<string, { title: string; description: string; stats: string; icon: React.ReactNode }> = {
  head: { title: "Cranial & Neurology", description: "Advanced diagnostic neuro-imaging, headache medicine, and microvascular stroke prevention.", stats: "Top 5% Nationally", icon: <Brain size={18} /> },
  neck: { title: "Cervical & Spine", description: "Specialized care for cervical radiculopathy, disc preservation, and chronic neck stiffness.", stats: "98% Success Rate", icon: <Activity size={18} /> },
  shoulder: { title: "Shoulder & Rotator Cuff", description: "Minimally invasive arthroscopy, labral stabilization, and total shoulder replacement.", stats: "Fast Recovery", icon: <Bone size={18} /> },
  upperArm: { title: "Upper Arm & Bicep", description: "Advanced treatment for biceps tendon tears, humerus stress, and brachial nerve health.", stats: "Sports Medicine", icon: <Activity size={18} /> },
  elbow: { title: "Elbow & Ulnar Joint", description: "Comprehensive care for tennis elbow, golfer's elbow, and ulnar entrapment decompression.", stats: "Precision Microsurgery", icon: <Bone size={18} /> },
  forearm: { title: "Forearm & Tendons", description: "Repetitive strain recovery, compartment testing, and extensor tendon rehab.", stats: "Advanced Therapy", icon: <Activity size={18} /> },
  wristHand: { title: "Wrist & Hand Surgery", description: "Endoscopic carpal tunnel release, thumb arthritis reconstruction, and delicate microsurgery.", stats: "High Dexterity Care", icon: <Stethoscope size={18} /> },
  chest: { title: "Thoracic & Cardiology", description: "Comprehensive cardiovascular diagnostics, non-invasive imaging, and arrhythmia mapping.", stats: "Award-Winning Cardiac Care", icon: <Heart size={18} /> },
  abdomen: { title: "Abdominal & Visceral", description: "Gastroenterology, visceral pain mapping, and minimally invasive diagnostic surgery.", stats: "Leading Diagnostic Tech", icon: <Activity size={18} /> },
  back: { title: "Lumbar Spine & Sciatica", description: "Robotic spine decompression, motion-preserving disc replacement, and interventional pain.", stats: "Fastest Return to Motion", icon: <Bone size={18} /> },
  hip: { title: "Pelvis & Hip Joint", description: "Robotic anterior total hip replacement, labral repair, and trochanteric bursitis therapy.", stats: "Over 1,200 Procedures/Yr", icon: <Bone size={18} /> },
  thigh: { title: "Thigh & Femur Health", description: "Sports medicine rehabilitation for hamstring strains, quadriceps tears, and meralgia paresthetica.", stats: "Rapid Athlete Recovery", icon: <Activity size={18} /> },
  knee: { title: "Knee Joint & Ligaments", description: "Arthroscopic meniscus restoration, ACL/MCL reconstruction, and robotic knee arthroplasty.", stats: "96% Patient Satisfaction", icon: <Bone size={18} /> },
  calf: { title: "Calf, Achilles & Vascular", description: "Vascular DVT screening, gastrocnemius tear repair, and Achilles regenerative therapy.", stats: "Immediate Ultrasound", icon: <Activity size={18} /> },
  ankleFoot: { title: "Ankle & Foot Podiatry", description: "Shockwave plantar fasciitis therapy, ankle stabilization, and 3D bunion correction.", stats: "Comprehensive Mobility", icon: <Bone size={18} /> },
};

const anatomicalShortcuts = [
  { id: 'head', label: 'Cranial / Head' },
  { id: 'neck', label: 'Cervical / Neck' },
  { id: 'chest', label: 'Chest / Heart' },
  { id: 'back', label: 'Spine / Back' },
  { id: 'shoulder', label: 'Shoulder' },
  { id: 'wristHand', label: 'Wrist / Hand' },
  { id: 'hip', label: 'Hip / Pelvis' },
  { id: 'knee', label: 'Knee Joint' },
  { id: 'ankleFoot', label: 'Ankle / Foot' },
];

const InteractiveAnatomyModule: React.FC = () => {
  const [selectedPart, setSelectedPart] = useState<string | null>('chest');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>(['heart-palpitations']);
  const [voicePopulatedSymptoms, setVoicePopulatedSymptoms] = useState<string[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [showAllMatched, setShowAllMatched] = useState(false);

  const insight = selectedPart ? regionInsights[selectedPart] : null;
  const availableSymptoms = selectedPart ? (regionSymptoms[selectedPart] || []) : [];

  // Handler for changing body part
  const handleSelectPart = (part: string | null) => {
    setSelectedPart(part);
    setShowAllMatched(false);
    if (part && regionSymptoms[part]?.length > 0) {
      // Pick first symptom as thoughtful default to demonstrate matching immediately
      setSelectedSymptoms([regionSymptoms[part][0].id]);
    } else {
      setSelectedSymptoms([]);
    }
  };

  // Handler for automatically populating symptom tags from voice input
  const handlePopulateSymptoms = (newSymptomIds: string[], suggestedRegion?: string) => {
    if (suggestedRegion && suggestedRegion !== selectedPart && regionSymptoms[suggestedRegion]) {
      setSelectedPart(suggestedRegion);
    }

    setSelectedSymptoms(prev => {
      const combined = Array.from(new Set([...prev, ...newSymptomIds]));
      return combined;
    });

    setVoicePopulatedSymptoms(prev => Array.from(new Set([...prev, ...newSymptomIds])));
  };

  // Handler for toggling symptom checklist items
  const toggleSymptom = (symptomId: string) => {
    setSelectedSymptoms(prev => 
      prev.includes(symptomId)
        ? prev.filter(id => id !== symptomId)
        : [...prev, symptomId]
    );
  };

  const selectAllSymptoms = () => {
    setSelectedSymptoms(availableSymptoms.map(s => s.id));
  };

  const clearSymptoms = () => {
    setSelectedSymptoms([]);
    setVoicePopulatedSymptoms([]);
  };

  // Run the dynamic matching algorithm across all doctors
  const scoredDoctors = doctors.map(doc => {
    const match = calculateDoctorMatch(doc, selectedPart, selectedSymptoms);
    return {
      doctor: doc,
      ...match,
    };
  });

  // Filter and sort doctors by refined match score
  const matchedDoctors = scoredDoctors
    .filter(item => {
      if (!selectedPart) return true;
      // Show doctors associated with body part OR having symptom focus matches
      return item.doctor.bodyParts.includes(selectedPart) || item.matchedSymptoms.length > 0;
    })
    .sort((a, b) => b.score - a.score);

  const displayDoctors = showAllMatched ? matchedDoctors : matchedDoctors.slice(0, 3);

  return (
    <div id="interactive-anatomy-module" className="flex flex-col h-full border border-slate-800 bg-[#090e1a] text-slate-200 relative overflow-hidden rounded-2xl shadow-2xl">
      {/* Subtle Texture Overlay */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-20 mix-blend-overlay" 
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23noise)' opacity='0.5'/%3E%3C/svg%3E")`,
        }}
      />
      
      {/* Top Header Bar */}
      <div className="border-b border-slate-800/80 p-4 md:px-6 flex flex-wrap justify-between items-center gap-3 bg-[#050812]/90 backdrop-blur-md relative z-10">
        <div className="flex items-center gap-3">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
          </span>
          <div>
            <h2 className="font-bold text-white uppercase tracking-widest text-sm flex items-center gap-2" style={{ fontFamily: '"Playfair Display", serif' }}>
              Interactive Human Anatomy & Specialist Matcher
            </h2>
            <p className="text-[11px] text-slate-400 font-mono">
              South Denver Precision Medical Intelligence
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {selectedPart && (
            <span className="text-[11px] font-mono text-cyan-300 uppercase tracking-widest border border-cyan-800/60 px-2.5 py-1 rounded-md bg-cyan-950/40 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
              Selected: {regionInsights[selectedPart]?.title || selectedPart}
            </span>
          )}
          {selectedPart && (
            <button
              onClick={() => handleSelectPart(null)}
              className="text-[11px] font-mono text-slate-400 hover:text-white px-2 py-1 rounded border border-slate-800 hover:border-slate-700 bg-slate-900/60 transition-colors"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Quick Region Selector Bar */}
      <div className="bg-[#070b16] border-b border-slate-800/60 px-4 py-2 flex items-center gap-1.5 overflow-x-auto custom-scrollbar relative z-10 text-[11px] font-mono">
        <span className="text-slate-500 uppercase tracking-wider shrink-0 text-[10px] mr-1">Quick Select:</span>
        {anatomicalShortcuts.map(item => (
          <button
            key={item.id}
            onClick={() => handleSelectPart(item.id)}
            className={`px-2.5 py-1 rounded-md shrink-0 transition-all font-medium ${
              selectedPart === item.id
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      
      {/* Main Content: Human Body Visualizer + Dynamic Symptoms Checklist + Matched Specialists */}
      <div className="flex-1 relative flex flex-col xl:flex-row overflow-hidden">
        
        {/* Left/Top: Human Body Visualizer Area */}
        <div className="flex-1 relative min-h-[420px] md:min-h-[520px] flex items-center justify-center p-4 bg-gradient-to-b from-[#080d1a] to-[#050812]">
          <BodyMap selectedPart={selectedPart} onSelectPart={handleSelectPart} />

          {/* Floating Instructions if no part is selected */}
          {!selectedPart && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-6">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-slate-950/90 border border-cyan-500/30 rounded-xl p-6 text-center max-w-md shadow-2xl backdrop-blur-md pointer-events-auto"
              >
                <Stethoscope size={32} className="mx-auto text-cyan-400 mb-3" />
                <h3 className="text-base font-bold text-white mb-2 font-mono uppercase tracking-wide">
                  Select Any Body Part to Begin
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  Click directly on any anatomical region of the human figure above (Head, Chest, Spine, Shoulder, Hip, Knee) to reveal its symptom checklist and dynamically calculate matched South Denver specialists.
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <button 
                    onClick={() => handleSelectPart('chest')}
                    className="px-3 py-1.5 rounded-lg bg-cyan-950/80 border border-cyan-800 text-cyan-300 text-xs font-mono hover:bg-cyan-900 transition-colors"
                  >
                    Try Chest / Cardiac
                  </button>
                  <button 
                    onClick={() => handleSelectPart('back')}
                    className="px-3 py-1.5 rounded-lg bg-cyan-950/80 border border-cyan-800 text-cyan-300 text-xs font-mono hover:bg-cyan-900 transition-colors"
                  >
                    Try Lumbar / Spine
                  </button>
                  <button 
                    onClick={() => handleSelectPart('head')}
                    className="px-3 py-1.5 rounded-lg bg-cyan-950/80 border border-cyan-800 text-cyan-300 text-xs font-mono hover:bg-cyan-900 transition-colors"
                  >
                    Try Cranial / Head
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </div>

        {/* Right: Dynamic Symptom Checklist & Matched Specialists Panel */}
        <AnimatePresence mode="wait">
          {selectedPart && (
            <motion.div 
              key={selectedPart}
              initial={{ opacity: 0, x: 25 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 25 }}
              transition={{ duration: 0.25 }}
              className="w-full xl:w-[460px] bg-[#050914]/95 backdrop-blur-xl border-t xl:border-t-0 xl:border-l border-slate-800 p-5 md:p-6 flex flex-col overflow-y-auto custom-scrollbar relative z-10 shadow-[-10px_0_30px_rgba(0,0,0,0.6)]"
            >
              
              {/* Region Header */}
              <div className="mb-5 pb-4 border-b border-slate-800/80">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-cyan-400 text-[10px] font-mono uppercase tracking-widest font-bold">
                    Region Analysis
                  </span>
                  <div className="h-px flex-1 bg-gradient-to-r from-cyan-900 to-transparent"></div>
                  {insight?.stats && (
                    <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/60 border border-cyan-800/60 px-2 py-0.5 rounded">
                      {insight.stats}
                    </span>
                  )}
                </div>

                <h3 className="text-xl font-bold text-white flex items-center gap-2.5 mb-1.5" style={{ fontFamily: '"Playfair Display", serif' }}>
                  <span className="text-cyan-400">{insight?.icon}</span>
                  {insight?.title || selectedPart.toUpperCase()}
                </h3>

                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  {insight?.description}
                </p>
              </div>

              {/* DYNAMIC SYMPTOM CHECKLIST SECTION */}
              <div className="mb-6">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-1.5">
                    <CheckSquare size={14} className="text-cyan-400" />
                    <h4 className="font-mono text-xs uppercase tracking-wider font-bold text-slate-200">
                      Common Symptoms Checklist
                    </h4>
                  </div>
                  
                  <div className="flex items-center gap-2 text-[10px] font-mono">
                    <button 
                      onClick={selectAllSymptoms}
                      className="text-cyan-400 hover:text-cyan-300 underline"
                    >
                      Select All
                    </button>
                    <span className="text-slate-600">|</span>
                    <button 
                      onClick={clearSymptoms}
                      className="text-slate-400 hover:text-slate-200 underline"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                {/* Integrated Voice-to-Text Symptom Intake Toggle */}
                <VoiceSymptomDictator
                  activeRegion={selectedPart}
                  selectedSymptoms={selectedSymptoms}
                  onPopulateSymptoms={handlePopulateSymptoms}
                  onClearSymptoms={clearSymptoms}
                  onSelectRegion={(reg) => handleSelectPart(reg)}
                />

                <p className="text-[11px] text-slate-400 mb-2">
                  Check symptoms below or speak verbally above to refine specialist match scores according to doctor subspecialties:
                </p>

                {/* Symptom Checklist Items */}
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1 custom-scrollbar">
                  {availableSymptoms.map((symptom: Symptom) => {
                    const isChecked = selectedSymptoms.includes(symptom.id);
                    const isVoiceMatched = voicePopulatedSymptoms.includes(symptom.id);

                    return (
                      <div
                        key={symptom.id}
                        id={`symptom-item-${symptom.id}`}
                        onClick={() => toggleSymptom(symptom.id)}
                        className={`p-2.5 rounded-lg border transition-all cursor-pointer select-none text-left flex items-start gap-2.5 ${
                          isChecked 
                            ? isVoiceMatched
                              ? 'bg-cyan-950/60 border-cyan-400/80 shadow-md shadow-cyan-950/70 ring-1 ring-cyan-500/40'
                              : 'bg-cyan-950/40 border-cyan-500/60 shadow-sm shadow-cyan-950/50' 
                            : 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-900/80 hover:border-slate-700'
                        }`}
                      >
                        <div className="mt-0.5 shrink-0 text-cyan-400">
                          {isChecked ? (
                            <CheckSquare size={16} className="text-cyan-400" />
                          ) : (
                            <Square size={16} className="text-slate-500" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1.5 flex-wrap">
                            <span className={`text-xs font-semibold leading-snug ${isChecked ? 'text-cyan-200' : 'text-slate-200'}`}>
                              {symptom.name}
                            </span>
                            <div className="flex items-center gap-1 shrink-0">
                              {isVoiceMatched && (
                                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-700/80 flex items-center gap-0.5 font-bold">
                                  <Mic size={9} /> Voice Tagged
                                </span>
                              )}
                              {symptom.urgency === 'urgent' ? (
                                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-rose-950/80 text-rose-300 border border-rose-800/60 shrink-0 uppercase">
                                  Urgent
                                </span>
                              ) : symptom.urgency === 'moderate' ? (
                                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-950/80 text-amber-300 border border-amber-800/60 shrink-0 uppercase">
                                  Moderate
                                </span>
                              ) : (
                                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 border border-slate-700 shrink-0 uppercase">
                                  Common
                                </span>
                              )}
                            </div>
                          </div>
                          <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">
                            {symptom.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}

                  {availableSymptoms.length === 0 && (
                    <div className="text-center py-6 text-slate-500 text-xs font-mono">
                      No specific symptoms cataloged for this sub-region.
                    </div>
                  )}
                </div>

                {/* Live Algorithm Refinement Banner */}
                <div className="mt-3 bg-slate-900/80 border border-slate-800 rounded-lg p-2.5 flex items-center justify-between text-[11px] font-mono">
                  <div className="flex items-center gap-2">
                    <Sparkles size={13} className="text-cyan-400 shrink-0" />
                    <span className="text-slate-300">
                      <strong>{selectedSymptoms.length}</strong> {selectedSymptoms.length === 1 ? 'symptom' : 'symptoms'} refining algorithm
                    </span>
                  </div>
                  <span className="text-cyan-400 font-bold">
                    {matchedDoctors.length} Specialists Matched
                  </span>
                </div>
              </div>

              {/* REFINED MATCHED SPECIALISTS LIST */}
              <div className="mt-auto pt-4 border-t border-slate-800/80">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5">
                    <Award size={14} className="text-cyan-400" />
                    <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-slate-200">
                      Matched Specialists ({matchedDoctors.length})
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">
                    Ranked by Specificity
                  </span>
                </div>

                <div className="space-y-3">
                  {displayDoctors.map(({ doctor: doc, score, matchLevel, matchReason, matchedSymptoms }) => (
                    <motion.div
                      key={doc.id}
                      id={`matched-doctor-card-${doc.id}`}
                      layout
                      onClick={() => setSelectedDoctor(doc)}
                      className="group cursor-pointer bg-slate-900/50 hover:bg-slate-800/60 p-3.5 rounded-xl border border-slate-800/80 hover:border-cyan-500/50 transition-all shadow-md hover:shadow-cyan-950/30 relative"
                    >
                      <div className="flex gap-3 items-start">
                        {/* Doctor Photo */}
                        <div className="relative shrink-0 mt-0.5">
                          <img
                            src={doc.image}
                            alt={doc.name}
                            className="w-12 h-12 rounded-xl object-cover grayscale group-hover:grayscale-0 transition-all duration-300 border border-slate-700"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-[#050914] rounded-full" title="Accepting patients"></div>
                        </div>

                        {/* Doctor Quick Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start gap-1">
                            <h4 className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors truncate">
                              {doc.name}
                            </h4>
                            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border shrink-0 ${
                              score >= 95 
                                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700/60' 
                                : score >= 90
                                ? 'bg-cyan-950/60 text-cyan-300 border-cyan-700/60'
                                : 'bg-slate-800 text-slate-300 border-slate-700'
                            }`}>
                              {score}% Match
                            </span>
                          </div>

                          {/* Full Specialty Preview */}
                          <p className="text-[10px] text-cyan-400/90 font-medium truncate mt-0.5">
                            {doc.fullSpecialty}
                          </p>

                          {/* Match Reason or Matched Symptoms */}
                          {matchedSymptoms.length > 0 && (
                            <div className="mt-1 flex items-center gap-1 text-[10px] font-mono text-emerald-400">
                              <Check size={10} />
                              <span className="truncate">Matches: {matchReason}</span>
                            </div>
                          )}

                          {/* Metrics row: rating, experience, office location */}
                          <div className="flex flex-wrap items-center justify-between gap-y-1 text-[10px] font-mono text-slate-400 mt-2 pt-2 border-t border-slate-800/60">
                            <div className="flex items-center gap-2">
                              <span className="flex items-center text-amber-400 font-bold">
                                <Star size={10} className="fill-amber-400 mr-0.5" />
                                {doc.rating.toFixed(1)}
                              </span>
                              <span>{doc.experience} Yrs Exp</span>
                            </div>

                            <span className="text-slate-400 truncate max-w-[140px]">
                              {doc.location.split(',')[0]}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Click prompt */}
                      <div className="mt-2 text-right">
                        <span className="text-[10px] font-mono text-cyan-400/70 group-hover:text-cyan-300 flex items-center justify-end gap-1">
                          View Full Profile <ChevronRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </motion.div>
                  ))}

                  {matchedDoctors.length === 0 && (
                    <div className="text-center py-6 text-slate-500 font-mono text-xs">
                      No matching specialists found for this specific criterion.
                    </div>
                  )}
                </div>

                {matchedDoctors.length > 3 && (
                  <button
                    onClick={() => setShowAllMatched(!showAllMatched)}
                    className="mt-3 w-full py-2.5 border border-slate-800 hover:border-cyan-800 text-xs font-mono uppercase tracking-widest text-slate-300 hover:text-cyan-300 bg-slate-900/60 hover:bg-cyan-950/30 rounded-lg transition-all flex items-center justify-center gap-1.5"
                  >
                    {showAllMatched ? 'Show Top Matches' : `View All ${matchedDoctors.length} Matched Specialists`}
                    <ArrowRight size={13} />
                  </button>
                )}
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* DETAILED DOCTOR PROFILE MODAL */}
      <DoctorModal 
        doctor={selectedDoctor} 
        onClose={() => setSelectedDoctor(null)}
        selectedSymptoms={selectedSymptoms}
      />
    </div>
  );
};

export default InteractiveAnatomyModule;
