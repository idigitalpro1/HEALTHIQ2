import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, MapPin, Calendar, Star, GraduationCap, Award, ShieldCheck, 
  Phone, Clock, Bookmark, CalendarPlus, Check, Copy, ExternalLink, 
  Sparkles, Stethoscope, HeartHandshake
} from 'lucide-react';
import { Doctor, regionSymptoms } from '../data';

interface DoctorModalProps {
  doctor: Doctor | null;
  onClose: () => void;
  selectedSymptoms?: string[];
}

const DoctorModal: React.FC<DoctorModalProps> = ({ doctor, onClose, selectedSymptoms = [] }) => {
  const [isSaved, setIsSaved] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [showCalendarOptions, setShowCalendarOptions] = useState(false);
  const [consultBooked, setConsultBooked] = useState(false);

  if (!doctor) return null;

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsSaved(!isSaved);
  };

  const handleCopyAddress = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!doctor) return;
    navigator.clipboard?.writeText(doctor.officeAddress);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2000);
  };

  const handleAddToCalendar = (type: 'google' | 'apple' | 'outlook', e: React.MouseEvent) => {
    e.stopPropagation();
    if (!doctor) return;

    const title = `Medical Consultation: ${doctor.name}`;
    const details = `Full Specialty: ${doctor.fullSpecialty}\nOffice Address: ${doctor.officeAddress}\nPhone: ${doctor.phone}\nClinic: ${doctor.location}\nAbout: ${doctor.aboutMe}`;
    const location = doctor.officeAddress;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 2);
    startDate.setHours(10, 0, 0, 0);
    const endDate = new Date(startDate);
    endDate.setHours(11, 0, 0, 0);

    let url = '';
    if (type === 'google') {
      const start = startDate.toISOString().replace(/-|:|\.\d\d\d/g, '');
      const end = endDate.toISOString().replace(/-|:|\.\d\d\d/g, '');
      url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${start}/${end}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(location)}`;
      window.open(url, '_blank');
    } else if (type === 'outlook') {
      url = `https://outlook.live.com/calendar/0/deeplink/compose?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(details)}&location=${encodeURIComponent(location)}&startdt=${startDate.toISOString()}&enddt=${endDate.toISOString()}`;
      window.open(url, '_blank');
    } else if (type === 'apple') {
      const icsContent = `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nSUMMARY:${title}\nDESCRIPTION:${details}\nLOCATION:${location}\nDTSTART:${startDate.toISOString().replace(/-|:|\.\d\d\d/g, '')}\nDTEND:${endDate.toISOString().replace(/-|:|\.\d\d\d/g, '')}\nEND:VEVENT\nEND:VCALENDAR`;
      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Consultation-${doctor.name.replace(/[^a-zA-Z]/g, '')}.ics`;
      link.click();
    }

    setShowCalendarOptions(false);
  };

  // Find names of matched symptoms if user had any selected
  const matchedSymptomNames = selectedSymptoms
    .filter(symId => doctor.symptomFocus?.includes(symId))
    .map(symId => {
      // Find symptom name across all regions
      for (const region of Object.values(regionSymptoms)) {
        const found = region.find(s => s.id === symId);
        if (found) return found.name;
      }
      return symId;
    });

  return (
    <AnimatePresence>
      <div 
        id="doctor-profile-modal-overlay"
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      >
        <motion.div
          id={`doctor-profile-modal-${doctor.id}`}
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 15 }}
          transition={{ type: "spring", duration: 0.4 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-[#0b1120] text-slate-100 w-full max-w-4xl max-h-[92vh] overflow-y-auto custom-scrollbar relative rounded-2xl shadow-2xl border border-cyan-500/30 flex flex-col"
        >
          {/* Header Bar */}
          <div className="sticky top-0 z-20 bg-[#070b14]/95 backdrop-blur-md border-b border-slate-800 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-500"></span>
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] uppercase tracking-widest text-cyan-400 font-bold">
                  Verified Specialist Profile
                </span>
                <span className="text-slate-600">•</span>
                <span className="text-xs text-slate-400 font-mono">South Denver Medical Registry</span>
              </div>
            </div>

            <button
              id="close-doctor-modal-btn"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
              title="Close profile"
            >
              <X size={20} />
            </button>
          </div>

          {/* Main Profile Body */}
          <div className="p-6 md:p-8 space-y-8">
            
            {/* Top Row: Hero Identity with Picture, Name, Full Specialty, and Key Highlights */}
            <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start">
              {/* Photo Column */}
              <div className="relative shrink-0 mx-auto md:mx-0">
                <div className="w-36 h-36 md:w-44 md:h-44 rounded-2xl overflow-hidden border-2 border-cyan-500/40 shadow-xl relative bg-slate-900">
                  <img
                    src={doctor.image}
                    alt={doctor.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                  <div className="absolute bottom-2 left-2 right-2 flex justify-between items-center text-[11px] font-mono font-bold text-white bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded-md border border-white/10">
                    <span>{doctor.experience} YRS EXP</span>
                    <span className="text-cyan-300">★ {doctor.rating.toFixed(1)}</span>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-900/50 py-1 px-2 rounded-md">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  {doctor.availability}
                </div>
              </div>

              {/* Title & Core Fields */}
              <div className="flex-1 min-w-0 text-center md:text-left">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider font-bold bg-cyan-950/60 text-cyan-300 border border-cyan-800/60">
                    {doctor.category.toUpperCase()}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                    {doctor.experience} Years Clinical Experience
                  </span>
                  {matchedSymptomNames.length > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-950/60 text-emerald-300 border border-emerald-800/60 flex items-center gap-1">
                      <Sparkles size={11} /> {matchedSymptomNames.length} Symptom Matches
                    </span>
                  )}
                </div>

                <h1 className="text-2xl md:text-3xl font-bold text-white mb-2" style={{ fontFamily: '"Playfair Display", serif' }}>
                  {doctor.name}
                </h1>

                {/* REQUIRED: Full Specialty Field */}
                <div className="mb-4">
                  <span className="text-xs uppercase tracking-wider font-mono text-cyan-400 font-bold block mb-1">
                    Full Specialty & Subspecialty Focus
                  </span>
                  <p className="text-sm md:text-base text-slate-200 font-medium bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
                    {doctor.fullSpecialty}
                  </p>
                </div>

                {/* Key Metric Cards: Experience & Patient Ratings */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                  {/* Experience Card */}
                  <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block mb-1">
                      Experience
                    </span>
                    <div className="text-xl font-bold text-white font-mono flex items-baseline gap-1">
                      {doctor.experience}
                      <span className="text-xs text-slate-400 font-sans font-normal">Years</span>
                    </div>
                    <span className="text-[10px] text-cyan-400 font-mono">Senior Attending</span>
                  </div>

                  {/* REQUIRED: Patient Ratings Field */}
                  <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block mb-1">
                      Patient Rating
                    </span>
                    <div className="text-xl font-bold text-amber-400 font-mono flex items-center gap-1">
                      <Star size={18} className="fill-amber-400 text-amber-400" />
                      {doctor.rating.toFixed(2)}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {doctor.reviewCount} Verified Reviews
                    </span>
                  </div>

                  {/* Bedside Rating Breakdown */}
                  <div className="col-span-2 sm:col-span-1 bg-slate-900/60 border border-slate-800 rounded-xl p-3 flex flex-col justify-center">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block mb-1">
                      Bedside / Comms
                    </span>
                    <div className="text-sm font-mono text-emerald-400 font-bold">
                      {doctor.ratingBreakdown.bedside}/5.0 • {doctor.ratingBreakdown.communication}/5.0
                    </div>
                    <span className="text-[10px] text-slate-400">99% Recommendation</span>
                  </div>
                </div>

              </div>
            </div>

            {/* REQUIRED: Office Address Box */}
            <div className="bg-gradient-to-r from-slate-900 to-slate-900/60 border border-cyan-900/40 rounded-xl p-4 md:p-5 shadow-inner">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin size={16} className="text-cyan-400 shrink-0" />
                    <span className="text-xs uppercase font-mono tracking-widest font-bold text-cyan-400">
                      Primary Office Address & Location
                    </span>
                  </div>
                  <p className="text-white font-semibold text-base mb-0.5">
                    {doctor.location}
                  </p>
                  <p className="text-sm text-slate-300 font-mono">
                    {doctor.officeAddress}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    id="copy-address-btn"
                    onClick={handleCopyAddress}
                    className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono flex items-center gap-1.5 border border-slate-700 transition-colors"
                    title="Copy address to clipboard"
                  >
                    {copiedAddress ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                    {copiedAddress ? 'Copied!' : 'Copy Address'}
                  </button>

                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(doctor.officeAddress)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/60 text-cyan-300 text-xs font-mono flex items-center gap-1.5 border border-cyan-800/60 transition-colors"
                  >
                    <ExternalLink size={14} />
                    Map Directions
                  </a>
                </div>
              </div>
            </div>

            {/* REQUIRED: Brief 'About Me' Section */}
            <div className="bg-[#050810] border-l-4 border-cyan-500 rounded-r-xl p-5 md:p-6 shadow-md">
              <div className="flex items-center gap-2 mb-3">
                <HeartHandshake size={18} className="text-cyan-400" />
                <h3 className="font-mono text-xs uppercase tracking-widest font-bold text-cyan-300">
                  About Me & Clinical Philosophy
                </h3>
              </div>
              <blockquote className="text-slate-200 text-sm md:text-base leading-relaxed italic" style={{ fontFamily: '"Playfair Display", serif' }}>
                "{doctor.aboutMe}"
              </blockquote>
              <div className="mt-3 text-right">
                <span className="text-xs font-mono text-cyan-400/80 uppercase tracking-widest">
                  — {doctor.name}
                </span>
              </div>
            </div>

            {/* Symptom Match Intelligence (if symptoms are selected) */}
            {matchedSymptomNames.length > 0 && (
              <div className="bg-emerald-950/20 border border-emerald-900/50 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles size={16} className="text-emerald-400" />
                  <span className="text-xs font-mono uppercase tracking-widest text-emerald-300 font-bold">
                    Direct Match with Your Selected Symptoms
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {matchedSymptomNames.map((sName, idx) => (
                    <span 
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-mono bg-emerald-900/40 text-emerald-200 border border-emerald-700/60"
                    >
                      <Check size={12} className="text-emerald-400" />
                      {sName}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* In-Depth Clinical Background & Credentials */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {/* Detailed Bio */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-slate-300 font-mono text-xs uppercase tracking-wider font-bold">
                  <Stethoscope size={16} className="text-cyan-400" />
                  Clinical Practice Overview
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {doctor.bio}
                </p>

                {doctor.featuredProcedures && doctor.featuredProcedures.length > 0 && (
                  <div className="pt-2">
                    <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-2">
                      Key Clinical Procedures:
                    </span>
                    <ul className="space-y-1 text-xs text-slate-300 font-mono">
                      {doctor.featuredProcedures.map((proc, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                          {proc}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Education, Certifications & Insurances */}
              <div className="space-y-4 bg-slate-900/40 rounded-xl p-4 border border-slate-800">
                <div>
                  <div className="flex items-center gap-2 text-slate-300 font-mono text-xs uppercase tracking-wider font-bold mb-1">
                    <GraduationCap size={16} className="text-cyan-400" />
                    Medical Education & Training
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {doctor.education}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-slate-300 font-mono text-xs uppercase tracking-wider font-bold mb-1">
                    <Award size={16} className="text-cyan-400" />
                    Board Certifications & Honors
                  </div>
                  <ul className="text-xs text-slate-300 space-y-1">
                    {doctor.certifications?.map((cert, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-cyan-400 mt-0.5">•</span>
                        <span>{cert}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-slate-300 font-mono text-xs uppercase tracking-wider font-bold mb-1">
                    <ShieldCheck size={16} className="text-cyan-400" />
                    Accepted Insurance Networks
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {doctor.insurances?.map((ins, i) => (
                      <span key={i} className="text-[11px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                        {ins}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-xs text-slate-400 font-mono">
                  <span>Languages: <strong className="text-slate-200">{doctor.languages.join(', ')}</strong></span>
                  <span>Office: <strong className="text-slate-200">{doctor.phone}</strong></span>
                </div>
              </div>
            </div>

            {/* Action Bottom Bar */}
            <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  onClick={handleSave}
                  className={`px-4 py-2.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 border transition-colors ${
                    isSaved
                      ? 'bg-cyan-950 text-cyan-300 border-cyan-700'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  {isSaved ? <Check size={14} /> : <Bookmark size={14} />}
                  {isSaved ? 'Doctor Saved' : 'Save Specialist'}
                </button>

                <div className="relative">
                  <button
                    onClick={() => setShowCalendarOptions(!showCalendarOptions)}
                    className="px-4 py-2.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider bg-slate-900 text-slate-300 border border-slate-700 hover:bg-slate-800 transition-colors flex items-center gap-2"
                  >
                    <CalendarPlus size={14} />
                    Sync Calendar
                  </button>

                  {showCalendarOptions && (
                    <div className="absolute bottom-full left-0 mb-2 w-48 bg-slate-900 border border-slate-700 rounded-lg shadow-2xl py-1 z-30 font-mono text-xs">
                      <button 
                        onClick={(e) => handleAddToCalendar('google', e)}
                        className="w-full text-left px-3 py-2 text-slate-200 hover:bg-cyan-950/60 hover:text-cyan-300"
                      >
                        Google Calendar
                      </button>
                      <button 
                        onClick={(e) => handleAddToCalendar('apple', e)}
                        className="w-full text-left px-3 py-2 text-slate-200 hover:bg-cyan-950/60 hover:text-cyan-300"
                      >
                        Apple / iCal (.ics)
                      </button>
                      <button 
                        onClick={(e) => handleAddToCalendar('outlook', e)}
                        className="w-full text-left px-3 py-2 text-slate-200 hover:bg-cyan-950/60 hover:text-cyan-300"
                      >
                        Outlook Web
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <a
                  href={`tel:${doctor.phone.replace(/[^0-9]/g, '')}`}
                  className="flex-1 sm:flex-initial px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 border border-slate-700 transition-colors"
                >
                  <Phone size={14} />
                  Call Office
                </a>

                <button
                  id="book-consult-btn"
                  onClick={() => setConsultBooked(true)}
                  className="flex-1 sm:flex-initial px-6 py-2.5 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-mono font-bold uppercase tracking-widest shadow-lg shadow-cyan-950/50 flex items-center justify-center gap-2 transition-all"
                >
                  {consultBooked ? (
                    <>
                      <Check size={14} /> Request Sent!
                    </>
                  ) : (
                    <>
                      <Calendar size={14} /> Request Consult
                    </>
                  )}
                </button>
              </div>
            </div>

            {consultBooked && (
              <div className="bg-emerald-950/50 border border-emerald-700 text-emerald-200 p-3 rounded-lg text-xs font-mono text-center animate-fade-in">
                ✓ Consultation request dispatched to {doctor.name}'s coordinator at {doctor.location}. Next availability: <strong>{doctor.availability}</strong>.
              </div>
            )}

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default DoctorModal;
