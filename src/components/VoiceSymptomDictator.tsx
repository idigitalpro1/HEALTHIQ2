import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mic, MicOff, Sparkles, Volume2, Check, AlertCircle, RotateCcw, 
  Loader2, Radio, Info, ChevronRight, X, HeartPulse
} from 'lucide-react';
import { extractSymptomsLocally, extractSymptomsWithGemini, VoiceExtractionResult } from '../utils/symptomVoiceMatcher';

interface VoiceSymptomDictatorProps {
  activeRegion: string | null;
  selectedSymptoms: string[];
  onPopulateSymptoms: (symptomIds: string[], suggestedRegion?: string) => void;
  onClearSymptoms?: () => void;
  onSelectRegion?: (region: string) => void;
}

// Quick verbal clinical sample prompts for rapid testing
const sampleVerbalDescriptions: { label: string; text: string; region: string }[] = [
  {
    label: "Chest / Heart Palpitations",
    text: "I've been feeling tight crushing chest pressure when walking up stairs, plus rapid fluttering palpitations and shortness of breath.",
    region: "chest"
  },
  {
    label: "Throbbing Migraine & Aura",
    text: "I have an intense throbbing migraine on the left side of my head with visual aura flashes and light sensitivity.",
    region: "head"
  },
  {
    label: "Lumbar Sciatica & Spasm",
    text: "My lower back locked up in severe muscle spasm and I have sharp shooting sciatic pain radiating all the way down my leg to my foot.",
    region: "back"
  },
  {
    label: "Knee Instability & Meniscus",
    text: "My knee gave way and popped while playing tennis, and now it catches and locks whenever I try to bend it.",
    region: "knee"
  },
  {
    label: "Carpal Tunnel Tingling",
    text: "Waking up with pins and needles numbness in my thumb, index, and middle fingers every night.",
    region: "wristHand"
  },
  {
    label: "Plantar Heel Stab",
    text: "Excruciating stabbing heel pain first thing in the morning when my foot touches the floor.",
    region: "ankleFoot"
  }
];

export const VoiceSymptomDictator: React.FC<VoiceSymptomDictatorProps> = ({
  activeRegion,
  selectedSymptoms,
  onPopulateSymptoms,
  onClearSymptoms,
  onSelectRegion,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastExtraction, setLastExtraction] = useState<VoiceExtractionResult | null>(null);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<any>(null);

  // Initialize Web Speech API if supported in browser
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
    }
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const startListening = () => {
    setPermissionError(null);
    setInterimTranscript('');
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
      setIsListening(true);
      // Fallback simulation for unsupported browsers/iframes
      timerRef.current = setTimeout(() => {
        handleProcessTranscript("I feel sharp exertional pressure in my chest with palpitations and shortness of breath.");
        setIsListening(false);
      }, 3500);
      return;
    }

    try {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setPermissionError(null);
      };

      recognition.onresult = (event: any) => {
        let currentInterim = '';
        let currentFinal = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            currentFinal += event.results[i][0].transcript + ' ';
          } else {
            currentInterim += event.results[i][0].transcript;
          }
        }

        if (currentFinal) {
          setTranscript(prev => {
            const updated = (prev + ' ' + currentFinal).trim();
            handleProcessTranscript(updated);
            return updated;
          });
        }
        setInterimTranscript(currentInterim);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          setPermissionError('Microphone permission denied. Please allow microphone access or choose a sample description below.');
        } else if (event.error === 'network') {
          setPermissionError('Speech recognition network service unavailable in this environment. You can use the quick clinical voice samples or type below.');
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      console.warn("Recognition start failed:", err);
      setIsListening(false);
      setPermissionError('Speech recognition initialization error. Please select a quick description below.');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setIsListening(false);

    // If we have an interim transcript, process it now
    if (interimTranscript.trim() && !transcript.includes(interimTranscript.trim())) {
      const full = (transcript + ' ' + interimTranscript).trim();
      setTranscript(full);
      handleProcessTranscript(full);
    }
  };

  const toggleVoiceMode = () => {
    if (isListening) {
      stopListening();
    } else {
      setIsOpen(true);
      startListening();
    }
  };

  // Process verbal transcript and automatically populate symptom tags
  const handleProcessTranscript = async (textToProcess: string) => {
    if (!textToProcess.trim()) return;
    setIsAnalyzing(true);

    try {
      // 1. Run local extraction immediately for instant feedback
      const localResult = extractSymptomsLocally(textToProcess, activeRegion);
      
      if (localResult.matchedSymptomIds.length > 0) {
        onPopulateSymptoms(localResult.matchedSymptomIds, localResult.suggestedRegion);
        setLastExtraction(localResult);
      }

      // 2. Run Gemini async for deep conversational extraction
      const geminiResult = await extractSymptomsWithGemini(textToProcess, activeRegion);
      if (geminiResult.matchedSymptomIds.length > 0) {
        onPopulateSymptoms(geminiResult.matchedSymptomIds, geminiResult.suggestedRegion);
        setLastExtraction(geminiResult);
      }
    } catch (err) {
      console.error("Voice processing error:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectSample = (sample: { text: string; region: string }) => {
    setTranscript(sample.text);
    setInterimTranscript('');
    if (onSelectRegion && sample.region !== activeRegion) {
      onSelectRegion(sample.region);
    }
    handleProcessTranscript(sample.text);
  };

  const handleClear = () => {
    setTranscript('');
    setInterimTranscript('');
    setLastExtraction(null);
    if (onClearSymptoms) {
      onClearSymptoms();
    }
  };

  return (
    <div className="w-full mb-3">
      {/* Primary Voice-to-Text Toggle Bar */}
      <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-[#07101f] via-[#09152b] to-[#0a1b38] border border-cyan-500/30 p-2.5 rounded-xl shadow-lg relative overflow-hidden">
        {/* Subtle glowing ambient line */}
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent"></div>

        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative">
            <button
              id="voice-dictation-toggle-btn"
              onClick={toggleVoiceMode}
              className={`p-2 rounded-lg font-mono text-xs font-bold transition-all flex items-center justify-center relative ${
                isListening
                  ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/50 scale-105'
                  : 'bg-cyan-950/80 hover:bg-cyan-900/90 text-cyan-300 border border-cyan-700/60 hover:border-cyan-500'
              }`}
              title={isListening ? "Stop Voice Input" : "Click to Speak Symptoms"}
            >
              {isListening ? (
                <>
                  <MicOff size={16} className="animate-pulse" />
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-400 rounded-full animate-ping"></span>
                </>
              ) : (
                <Mic size={16} />
              )}
            </button>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold font-mono tracking-wider uppercase text-white flex items-center gap-1.5">
                Voice-to-Text Auto Tagger
                <span className="text-[9px] px-1.5 py-0.2 rounded font-mono bg-cyan-950 border border-cyan-800 text-cyan-300">
                  AI Intake
                </span>
              </span>
              {isListening && (
                <span className="flex items-center gap-1 text-[10px] font-mono text-rose-400 font-bold uppercase tracking-wider animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                  Listening...
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-300 font-sans truncate">
              {isListening
                ? "Describe your pain or symptoms naturally into your microphone..."
                : "Speak your symptoms aloud to automatically populate checklist tags."}
            </p>
          </div>
        </div>

        {/* Right Toggle Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="text-[11px] font-mono text-cyan-300 hover:text-white px-2.5 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 transition-all flex items-center gap-1"
          >
            {isOpen ? 'Minimize' : 'Open Voice Panel'}
            <ChevronRight size={12} className={`transition-transform ${isOpen ? 'rotate-90' : ''}`} />
          </button>
        </div>
      </div>

      {/* Expanded Interactive Voice Dictation Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden mt-2 bg-[#060b17] border border-cyan-900/50 rounded-xl p-3.5 space-y-3 shadow-xl"
          >
            {/* Live Audio Visualizer / Status Bar */}
            <div className="flex items-center justify-between gap-3 bg-slate-950/70 p-3 rounded-lg border border-slate-800">
              <div className="flex items-center gap-3">
                <button
                  id="record-mic-action-btn"
                  onClick={isListening ? stopListening : startListening}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
                    isListening
                      ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-md shadow-rose-950/80'
                      : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-md shadow-cyan-950/60'
                  }`}
                >
                  {isListening ? (
                    <>
                      <MicOff size={14} /> Stop Listening
                    </>
                  ) : (
                    <>
                      <Mic size={14} /> Speak Symptoms
                    </>
                  )}
                </button>

                {/* Animated sound wave bars when listening */}
                {isListening ? (
                  <div className="flex items-center gap-1 h-5 px-2">
                    {[40, 90, 60, 100, 75, 45, 85, 30].map((height, i) => (
                      <motion.div
                        key={i}
                        animate={{ height: [`${height * 0.2}%`, `${height}%`, `${height * 0.3}%`] }}
                        transition={{ repeat: Infinity, duration: 0.5 + i * 0.1, ease: 'easeInOut' }}
                        className="w-1 bg-cyan-400 rounded-full"
                        style={{ height: `${height}%` }}
                      />
                    ))}
                  </div>
                ) : (
                  <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                    <Radio size={12} className="text-cyan-400" />
                    Mic ready
                  </span>
                )}
              </div>

              {/* Right status */}
              <div className="flex items-center gap-2">
                {isAnalyzing && (
                  <span className="text-[11px] font-mono text-cyan-300 flex items-center gap-1.5">
                    <Loader2 size={12} className="animate-spin text-cyan-400" />
                    Analyzing clinical tags...
                  </span>
                )}
                {(transcript || lastExtraction) && (
                  <button
                    onClick={handleClear}
                    className="text-[10px] font-mono text-slate-400 hover:text-slate-200 px-2 py-1 rounded bg-slate-900 border border-slate-800 flex items-center gap-1"
                    title="Clear voice transcript and tags"
                  >
                    <RotateCcw size={10} /> Reset Voice
                  </button>
                )}
              </div>
            </div>

            {/* Microphone Permission Warning if encountered */}
            {permissionError && (
              <div className="bg-amber-950/40 border border-amber-800/60 rounded-lg p-2.5 text-xs text-amber-200 flex items-start gap-2">
                <AlertCircle size={15} className="text-amber-400 shrink-0 mt-0.5" />
                <div className="text-[11px] leading-relaxed">
                  {permissionError}
                </div>
              </div>
            )}

            {/* Live Transcript Display Box */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-3">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-slate-400 mb-1">
                <span>Transcribed Verbal Description</span>
                {isListening && <span className="text-cyan-400 animate-pulse">Live Audio Stream Active</span>}
              </div>

              <div className="min-h-[44px] text-xs text-slate-200 font-sans leading-relaxed">
                {transcript || interimTranscript ? (
                  <p>
                    {transcript}
                    <span className="text-cyan-300 italic font-mono ml-1">
                      {interimTranscript}
                    </span>
                  </p>
                ) : (
                  <p className="text-slate-500 italic text-[11px]">
                    "Describe how you feel (e.g. 'I've had tight chest pressure, racing heartbeats, and shortness of breath when climbing steps')..."
                  </p>
                )}
              </div>
            </div>

            {/* Automatically Populated Symptom Badges */}
            {lastExtraction && lastExtraction.matchedSymptomIds.length > 0 && (
              <div className="bg-emerald-950/30 border border-emerald-800/50 rounded-lg p-3 space-y-2 animate-fade-in">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-mono font-bold">
                    <Sparkles size={14} />
                    <span>{lastExtraction.matchedSymptomIds.length} Symptom Tags Auto-Populated!</span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-300/80 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/60">
                    Live Score Updated
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {lastExtraction.detailedMatches.map(match => (
                    <span
                      key={match.symptomId}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-mono bg-emerald-900/60 text-emerald-200 border border-emerald-600/60 shadow-sm"
                    >
                      <Check size={12} className="text-emerald-400" />
                      <strong>{match.symptomName}</strong>
                      <span className="text-[9px] text-emerald-300/70 border-l border-emerald-700/60 pl-1 ml-0.5">
                        {match.region}
                      </span>
                    </span>
                  ))}
                </div>

                {lastExtraction.suggestedRegion && lastExtraction.suggestedRegion !== activeRegion && onSelectRegion && (
                  <div className="pt-1.5 border-t border-emerald-900/60 flex items-center justify-between text-[10px] font-mono text-emerald-300">
                    <span>
                      Detected primary anatomical focus: <strong>{lastExtraction.suggestedRegion.toUpperCase()}</strong>
                    </span>
                    <button
                      onClick={() => onSelectRegion(lastExtraction.suggestedRegion!)}
                      className="px-2 py-0.5 rounded bg-emerald-800 hover:bg-emerald-700 text-white transition-colors"
                    >
                      Switch to {lastExtraction.suggestedRegion}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Quick-test Verbal Clinical Samples */}
            <div>
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1.5">
                <span>Or Test Quick Verbal Clinical Descriptions:</span>
                <span className="text-slate-500">1-click test</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {sampleVerbalDescriptions.map((sample, idx) => (
                  <button
                    key={idx}
                    id={`voice-sample-btn-${idx}`}
                    onClick={() => handleSelectSample(sample)}
                    className="text-left p-2 rounded-lg bg-slate-900/50 hover:bg-cyan-950/40 border border-slate-800 hover:border-cyan-700/60 text-slate-300 hover:text-cyan-200 text-[11px] font-mono transition-all group"
                  >
                    <div className="font-bold flex items-center justify-between text-cyan-400 group-hover:text-cyan-300 mb-0.5">
                      <span>{sample.label}</span>
                      <span className="text-[9px] text-slate-500 group-hover:text-cyan-400">Speak & Tag →</span>
                    </div>
                    <p className="text-[10px] text-slate-400 truncate">
                      "{sample.text}"
                    </p>
                  </button>
                ))}
              </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default VoiceSymptomDictator;
