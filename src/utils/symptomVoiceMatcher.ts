import { regionSymptoms, Symptom } from '../data';
import { GoogleGenAI } from "@google/genai";

export interface SymptomMatchResult {
  symptomId: string;
  symptomName: string;
  region: string;
  confidence: number;
  matchedPhrase: string;
}

export interface VoiceExtractionResult {
  matchedSymptomIds: string[];
  detailedMatches: SymptomMatchResult[];
  suggestedRegion?: string;
  summaryText: string;
}

// Comprehensive dictionary of colloquial and clinical speech patterns for each symptom
const symptomKeywords: Record<string, { region: string; keywords: string[]; synonyms: string[] }> = {
  // Head
  'migraine-aura': {
    region: 'head',
    keywords: ['migraine', 'aura', 'throbbing', 'pulsating', 'light sensitivity', 'flashes', 'scintillations', 'photophobia', 'one side of head', 'visual distortion'],
    synonyms: ['throbbing headache', 'eye flashes', 'sick headache', 'pounding temple', 'half of my head hurts']
  },
  'tension-headache': {
    region: 'head',
    keywords: ['tension', 'band', 'tight band', 'scalp', 'forehead', 'dull ache', 'headband', 'stress headache'],
    synonyms: ['tight around my head', 'band around forehead', 'scalp tenderness', 'dull constant headache']
  },
  'vertigo-dizziness': {
    region: 'head',
    keywords: ['vertigo', 'dizzy', 'dizziness', 'spinning', 'equilibrium', 'balance', 'room spinning', 'lightheaded', 'unsteady', 'woozy'],
    synonyms: ['room is spinning', 'lost my balance', 'feel faint', 'floating sensation', 'spinning when i turn my head']
  },
  'facial-numbness': {
    region: 'head',
    keywords: ['trigeminal', 'face numbness', 'facial tingling', 'electric shock face', 'cheek numb', 'jaw pain', 'pins and needles face'],
    synonyms: ['electric pain in my cheek', 'half my face feels numb', 'shooting pain in my jaw']
  },
  'sinus-pressure': {
    region: 'head',
    keywords: ['sinus', 'congestion', 'nasal', 'sinus pressure', 'stuffy nose', 'behind my eyes', 'cheek pressure', 'maxillary'],
    synonyms: ['heavy face', 'sinus headache', 'clogged sinuses', 'pressure under my eyes']
  },
  'brain-fog': {
    region: 'head',
    keywords: ['brain fog', 'foggy', 'cognitive', 'forgetful', 'can’t focus', 'trouble concentrating', 'mental fatigue', 'cloudy head'],
    synonyms: ['head feels fuzzy', 'memory lapse', 'cannot concentrate', 'mental haze']
  },

  // Neck
  'cervical-radiculopathy': {
    region: 'neck',
    keywords: ['cervical', 'radiculopathy', 'pinched nerve', 'shooting down arm', 'neck to fingers', 'electric shock arm', 'nerve root'],
    synonyms: ['pain shooting down my arm', 'pinched nerve in neck', 'burning down to my hand']
  },
  'neck-stiffness': {
    region: 'neck',
    keywords: ['neck stiffness', 'stiff neck', 'can’t turn head', 'range of motion', 'crick in neck', 'tight neck', 'locked neck'],
    synonyms: ['cannot look over my shoulder', 'woke up with stiff neck', 'neck locked']
  },
  'whiplash-spasm': {
    region: 'neck',
    keywords: ['whiplash', 'neck spasm', 'trapezius', 'car accident', 'rear ended', 'jerked neck', 'sudden stop'],
    synonyms: ['spasm in neck and shoulders', 'whiplash injury', 'trapezius locked up']
  },
  'thyroid-globus': {
    region: 'neck',
    keywords: ['thyroid', 'globus', 'lump in throat', 'swallowing discomfort', 'fullness front of neck', 'goiter', 'difficulty swallowing'],
    synonyms: ['feels like a lump in my throat', 'trouble swallowing', 'front of my neck feels swollen']
  },
  'occipital-neuralgia': {
    region: 'neck',
    keywords: ['occipital', 'neuralgia', 'base of skull', 'piercing head pain', 'back of skull', 'sharp shock skull'],
    synonyms: ['pain at base of my skull', 'shocks up the back of my head']
  },

  // Shoulder
  'rotator-cuff-tear': {
    region: 'shoulder',
    keywords: ['rotator cuff', 'can’t lift arm', 'overhead reach', 'shoulder tear', 'supraspinatus', 'shoulder weakness', 'reach behind back'],
    synonyms: ['cannot raise my arm', 'pain lifting arm over head', 'torn rotator cuff', 'weak shoulder']
  },
  'frozen-shoulder': {
    region: 'shoulder',
    keywords: ['frozen shoulder', 'adhesive capsulitis', 'cannot rotate arm', 'stiff shoulder', 'restricted shoulder', 'locked shoulder'],
    synonyms: ['shoulder won’t move', 'locked shoulder joint', 'frozen joint']
  },
  'ac-joint-pain': {
    region: 'shoulder',
    keywords: ['ac joint', 'clavicle', 'collarbone', 'shoulder step off', 'top of shoulder', 'point tenderness shoulder'],
    synonyms: ['pain on top of shoulder bone', 'collarbone joint hurts', 'ac separation']
  },
  'shoulder-clicking': {
    region: 'shoulder',
    keywords: ['shoulder clicking', 'popping shoulder', 'labral', 'labrum', 'slipping out of socket', 'shoulder instability', 'subluxation'],
    synonyms: ['shoulder pops when moving', 'feels like shoulder is popping out', 'clicking in joint']
  },
  'shoulder-bursitis': {
    region: 'shoulder',
    keywords: ['shoulder bursitis', 'bursitis', 'sleeping on shoulder', 'burning shoulder', 'subacromial', 'night ache shoulder'],
    synonyms: ['can’t sleep on my side', 'burning ache in shoulder', 'shoulder hurts at night']
  },

  // Upper Arm & Elbow
  'biceps-tendonitis': {
    region: 'upperArm',
    keywords: ['biceps', 'bicep pain', 'front of upper arm', 'lifting weights arm', 'flexing arm', 'anterior groove'],
    synonyms: ['pain in front of arm when lifting', 'biceps tendon ache']
  },
  'triceps-strain': {
    region: 'upperArm',
    keywords: ['triceps', 'back of arm', 'straightening elbow', 'pushing arm', 'posterior arm'],
    synonyms: ['pain on back of upper arm', 'hurts to straighten my arm']
  },
  'brachial-tingling': {
    region: 'upperArm',
    keywords: ['brachial', 'arm heaviness', 'diffuse tingling arm', 'burning down arm', 'dead arm feeling'],
    synonyms: ['my arm feels heavy and numb', 'tingling all down my arm']
  },
  'tennis-elbow': {
    region: 'elbow',
    keywords: ['tennis elbow', 'outer elbow', 'lateral epicondyle', 'gripping pain', 'typing elbow', 'extensor elbow'],
    synonyms: ['outside of elbow hurts', 'pain when gripping a cup', 'hurts to shake hands']
  },
  'golfers-elbow': {
    region: 'elbow',
    keywords: ['golfer’s elbow', 'golfers elbow', 'inner elbow', 'medial epicondyle', 'wrist flexion'],
    synonyms: ['inside of elbow hurts', 'elbow pain flexing wrist']
  },
  'cubital-tunnel': {
    region: 'elbow',
    keywords: ['cubital tunnel', 'ulnar nerve', 'pinky tingling', 'ring finger numb', 'funny bone pain'],
    synonyms: ['pinky and ring finger are asleep', 'numbness in pinky', 'elbow funny bone tingling']
  },
  'olecranon-bursitis': {
    region: 'elbow',
    keywords: ['olecranon', 'elbow swelling', 'fluid sac elbow', 'goose egg elbow', 'elbow tip bump'],
    synonyms: ['puffy bump on my elbow tip', 'swollen fluid lump on elbow']
  },

  // Forearm & Wrist/Hand
  'forearm-rsi': {
    region: 'forearm',
    keywords: ['forearm tightness', 'repetitive strain', 'rsi', 'forearm burning', 'keyboard typing forearm'],
    synonyms: ['forearms ache after typing', 'tight forearm muscles']
  },
  'pronator-syndrome': {
    region: 'forearm',
    keywords: ['pronator', 'forearm pinch', 'deep forearm ache', 'pronator teres'],
    synonyms: ['deep aching in my forearm', 'forearm nerve pinch']
  },
  'carpal-tunnel': {
    region: 'wristHand',
    keywords: ['carpal tunnel', 'numb fingers', 'thumb numbness', 'index finger numb', 'waking up numb', 'wrist tingling', 'median nerve'],
    synonyms: ['hands go numb at night', 'wake up shaking my hands', 'pins and needles in thumb and index', 'numb fingers']
  },
  'de-quervains': {
    region: 'wristHand',
    keywords: ['de quervain', 'thumb base', 'radial wrist', 'pinching thumb', 'texting thumb', 'opening jars wrist'],
    synonyms: ['sharp pain at base of thumb', 'wrist hurts when texting', 'pain grasping with thumb']
  },
  'trigger-finger': {
    region: 'wristHand',
    keywords: ['trigger finger', 'finger locking', 'finger catching', 'finger snapping', 'tendon sheath pop'],
    synonyms: ['finger gets stuck bent', 'finger pops open painfully', 'trigger thumb']
  },
  'thumb-arthritis': {
    region: 'wristHand',
    keywords: ['thumb arthritis', 'cmc joint', 'basal thumb', 'opening jars', 'turning keys', 'base of thumb pain'],
    synonyms: ['pain turning a key', 'can’t open jar because of thumb', 'grinding at base of thumb']
  },
  'ganglion-cyst': {
    region: 'wristHand',
    keywords: ['ganglion cyst', 'wrist cyst', 'bump on wrist', 'fluid bump wrist', 'wrist lump'],
    synonyms: ['hard lump on back of wrist', 'visible bump on my wrist']
  },

  // Chest
  'heart-palpitations': {
    region: 'chest',
    keywords: ['palpitations', 'fluttering', 'racing heart', 'skipped beats', 'racing pulse', 'heart pounding', 'rapid heartbeat', 'arrhythmia', 'ticker flutter'],
    synonyms: ['heart feels like it is fluttering', 'heart skips a beat', 'fast pounding heartbeat', 'racing chest', 'heart flip flops']
  },
  'exertional-tightness': {
    region: 'chest',
    keywords: ['chest pressure', 'chest tightness', 'substernal', 'squeezing chest', 'heavy chest', 'elephant on chest', 'exertion', 'stairs', 'climbing stairs chest', 'angina'],
    synonyms: ['tightness in my chest when walking', 'heavy weight on my chest', 'chest squeezed', 'crushing chest pressure', 'pressure when climbing stairs']
  },
  'dyspnea-shortness-breath': {
    region: 'chest',
    keywords: ['shortness of breath', 'short of breath', 'hard to breathe', 'can’t breathe', 'dyspnea', 'air hunger', 'wheezing', 'winded', 'out of breath', 'breathless'],
    synonyms: ['can’t catch my breath', 'winded doing simple tasks', 'trouble getting a full breath', 'feeling breathless', 'air hunger']
  },
  'costochondritis': {
    region: 'chest',
    keywords: ['costochondritis', 'rib pain', 'ribcage tenderness', 'sternum pain', 'hurts to press on ribs', 'reproducible rib'],
    synonyms: ['tender when i push on my sternum', 'sharp pain in ribcage wall', 'rib bones hurt']
  },
  'gerd-chest-burn': {
    region: 'chest',
    keywords: ['acid reflux', 'heartburn', 'burning chest', 'gerd', 'esophageal', 'burning throat', 'after meals chest burn', 'indigestion'],
    synonyms: ['burning in center of chest after eating', 'acid coming up', 'severe heartburn', 'chest burning after dinner']
  },

  // Abdomen
  'epigastric-gerd': {
    region: 'abdomen',
    keywords: ['epigastric', 'stomach burning', 'gnawing stomach', 'acid hypersecretion', 'antacid relief', 'upper stomach ache'],
    synonyms: ['gnawing pain in upper stomach', 'burning stomach relieved by tums', 'epigastric ache']
  },
  'biliary-colic': {
    region: 'abdomen',
    keywords: ['gallbladder', 'biliary colic', 'right upper quadrant', 'fatty meal pain', 'radiating to shoulder blade', 'cholecystitis'],
    synonyms: ['pain in upper right belly after greasy food', 'gallbladder attack', 'pain shoots to right shoulder']
  },
  'ibs-bloating': {
    region: 'abdomen',
    keywords: ['bloating', 'cramping', 'ibs', 'motility', 'distension', 'bowel habits', 'irritable bowel', 'belly bloat'],
    synonyms: ['stomach is swollen and bloated', 'painful abdominal cramping', 'gassy and distended']
  },
  'hernia-bulge': {
    region: 'abdomen',
    keywords: ['hernia', 'groin bulge', 'umbilical bulge', 'inguinal hernia', 'bulge when coughing', 'protrusion'],
    synonyms: ['visible bulge in my groin', 'lump pops out when i stand or cough', 'belly button hernia']
  },

  // Back
  'lumbar-sciatica': {
    region: 'back',
    keywords: ['sciatica', 'shooting down leg', 'lumbar disc', 'herniated disc', 'buttock to calf', 'l4 l5 s1', 'pinched nerve back', 'nerve root compression'],
    synonyms: ['pain shooting down my leg into foot', 'sciatica nerve pain', 'herniated lower back disc', 'electric shocks down back of thigh']
  },
  'spinal-stenosis': {
    region: 'back',
    keywords: ['spinal stenosis', 'stenosis', 'heavy legs', 'walking bent over', 'shopping cart relief', 'claudication', 'neurogenic'],
    synonyms: ['legs get heavy after walking a block', 'feel better when leaning forward on a cart', 'numb legs when standing straight']
  },
  'acute-back-spasm': {
    region: 'back',
    keywords: ['back spasm', 'erector spinae', 'locked back', 'can’t stand up', 'unable to stand', 'threw my back out', 'muscle guarding'],
    synonyms: ['my back completely locked up', 'threw out my lower back', 'cannot stand up straight', 'severe muscle spasm in back']
  },
  'si-joint-dysfunction': {
    region: 'back',
    keywords: ['si joint', 'sacroiliac', 'pelvic ache', 'sit to stand back', 'unilateral low back', 'tailbone side pain'],
    synonyms: ['pain when getting up from a chair', 'one side of lower back right above buttock', 'si joint ache']
  },
  'thoracic-posture': {
    region: 'back',
    keywords: ['between shoulder blades', 'rhomboid', 'thoracic', 'posture pain', 'computer work back', 'mid back ache', 'kyphosis'],
    synonyms: ['ache between my shoulder blades from sitting at computer', 'mid back burning', 'upper spine posture ache']
  },

  // Hip
  'hip-osteoarthritis': {
    region: 'hip',
    keywords: ['hip arthritis', 'groin stiffness', 'hip osteoarthritis', 'morning hip pain', 'first steps hip', 'internal rotation'],
    synonyms: ['deep groin stiffness in the morning', 'hip joint aches when walking', 'hard to put on my socks']
  },
  'hip-labral-tear': {
    region: 'hip',
    keywords: ['hip labral tear', 'acetabular labrum', 'catching hip', 'squatting hip pain', 'pivoting hip', 'sharp anterior hip'],
    synonyms: ['hip clicks or catches when squatting', 'sharp pinch in front of hip', 'torn hip labrum']
  },
  'trochanteric-bursitis': {
    region: 'hip',
    keywords: ['trochanteric', 'hip bursitis', 'lateral hip', 'sleeping on side hip', 'outer hip bone', 'tender hip bone'],
    synonyms: ['outer hip is so sore to touch', 'cannot sleep on that side because of hip', 'bursitis on outside of hip']
  },
  'it-band-friction': {
    region: 'hip',
    keywords: ['it band', 'snapping hip', 'iliotibial', 'lateral pelvic', 'hip snap', 'clicking outside hip'],
    synonyms: ['snapping sensation over my hip bone', 'tight it band along side of hip']
  },

  // Thigh
  'hamstring-strain': {
    region: 'thigh',
    keywords: ['hamstring', 'pulled hamstring', 'back of thigh', 'high gluteal pull', 'sprinting pain', 'hamstring pop'],
    synonyms: ['pulled a muscle in the back of my thigh', 'sudden pop in hamstring', 'tender when sitting on back of leg']
  },
  'quad-tendonitis': {
    region: 'thigh',
    keywords: ['quad', 'quadriceps', 'front of thigh', 'above kneecap', 'thigh heaviness', 'quad stiffness'],
    synonyms: ['front of my thigh is stiff and sore', 'muscle ache above my knee']
  },
  'meralgia-paresthetica': {
    region: 'thigh',
    keywords: ['meralgia', 'outer thigh burning', 'lateral femoral cutaneous', 'numb outer thigh', 'hypersensitive thigh'],
    synonyms: ['burning numb patch on outside of thigh', 'feels like a sunburn on front outer thigh']
  },

  // Knee
  'meniscus-tear': {
    region: 'knee',
    keywords: ['meniscus', 'meniscal tear', 'joint line', 'knee locking', 'knee catching', 'twisting knee', 'swollen knee joint line'],
    synonyms: ['twisted my knee and it locked', 'catching sensation inside knee', 'torn meniscus', 'tender along the knee joint line']
  },
  'acl-instability': {
    region: 'knee',
    keywords: ['acl', 'giving way', 'knee buckled', 'knee popped', 'knee unstable', 'pivoting knee', 'collateral ligament', 'laxity'],
    synonyms: ['heard a loud pop in my knee', 'knee gave out under me', 'knee buckles when turning', 'unstable knee going downstairs']
  },
  'patellofemoral-pain': {
    region: 'knee',
    keywords: ['runner’s knee', 'runners knee', 'patellofemoral', 'kneecap pain', 'grinding knee', 'crepitus', 'downhill knee', 'sitting long knee'],
    synonyms: ['kneecap grinds when bending', 'pain behind kneecap going down stairs', 'crunching knee after sitting']
  },
  'knee-osteoarthritis': {
    region: 'knee',
    keywords: ['knee arthritis', 'knee osteoarthritis', 'cartilage wear', 'morning knee stiffness', 'bone on bone knee', 'weather knee pain'],
    synonyms: ['stiff knees in morning', 'bone on bone knee pain', 'aching knee joints']
  },
  'bakers-cyst': {
    region: 'knee',
    keywords: ['baker’s cyst', 'bakers cyst', 'behind knee', 'popliteal fossa', 'swelling back of knee', 'tight bend knee'],
    synonyms: ['swelling in the crease behind my knee', 'balloon feeling behind knee', 'hard to bend knee completely']
  },

  // Calf
  'tennis-leg-tear': {
    region: 'calf',
    keywords: ['tennis leg', 'gastrocnemius', 'calf tear', 'kicked in calf', 'sharp snap in calf', 'calf pop'],
    synonyms: ['felt like someone kicked me in the calf', 'sudden pop in calf while pushing off']
  },
  'dvt-calf-swelling': {
    region: 'calf',
    keywords: ['dvt', 'deep vein thrombosis', 'calf swelling', 'warm calf', 'red calf', 'blood clot calf', 'unilateral calf edema'],
    synonyms: ['one calf is red hot and swollen', 'deep throbbing ache in one calf', 'blood clot warning']
  },
  'nocturnal-cramps': {
    region: 'calf',
    keywords: ['night cramps', 'charley horse', 'calf spasms', 'nocturnal cramp', 'restless legs', 'waking up calf cramp'],
    synonyms: ['severe charley horse waking me up', 'violent calf cramps at night', 'legs twitching at night']
  },
  'achilles-strain-calf': {
    region: 'calf',
    keywords: ['soleus', 'achilles tightness', 'lower calf pull', 'distal calf stiffness', 'morning calf pulling'],
    synonyms: ['tightness at bottom of my calf', 'pulling sensation above the heel']
  },

  // Ankle & Foot
  'plantar-fasciitis': {
    region: 'ankleFoot',
    keywords: ['plantar fasciitis', 'heel pain', 'morning heel stab', 'first step out of bed', 'calcaneus', 'bottom of heel pain'],
    synonyms: ['stabbing heel pain when I first step out of bed', 'feels like a nail in my heel', 'bottom of heel hurts in the morning']
  },
  'ankle-sprain-instability': {
    region: 'ankleFoot',
    keywords: ['ankle sprain', 'rolled ankle', 'twisted ankle', 'inversion rollover', 'atfl', 'wobbly ankle', 'ankle swelling'],
    synonyms: ['rolled my ankle playing sports', 'twisted ankle swollen and bruised', 'ankle wobbles and gives out']
  },
  'achilles-tendinopathy': {
    region: 'ankleFoot',
    keywords: ['achilles', 'achilles tendon', 'heel cord', 'retrocalcaneal', 'burning tendon', 'push off pain'],
    synonyms: ['burning pain in back of heel tendon', 'thickened tender achilles tendon', 'hurts to push off toes']
  },
  'mortons-neuroma': {
    region: 'ankleFoot',
    keywords: ['morton’s neuroma', 'mortons neuroma', 'walking on marble', 'electric toe pain', 'ball of foot burning', '3rd 4th metatarsal'],
    synonyms: ['feels like walking on a pebble or marble', 'electric burning sensation in my toes', 'sharp burning in ball of foot']
  },
  'bunion-hallux': {
    region: 'ankleFoot',
    keywords: ['bunion', 'hallux valgus', 'big toe bump', 'crooked big toe', 'red big toe joint', 'narrow shoes pain'],
    synonyms: ['painful bump on the side of my big toe', 'big toe turning inward', 'shoes rub painfully on toe joint']
  },
};

// Region body words mapping to assist switching/suggesting regions
const regionNamePatterns: Record<string, string[]> = {
  head: ['head', 'forehead', 'temple', 'scalp', 'skull', 'brain', 'face', 'migraine', 'dizzy'],
  neck: ['neck', 'cervical', 'throat', 'whiplash', 'trapezius'],
  chest: ['chest', 'heart', 'sternum', 'rib', 'cardiac', 'palpitation', 'breath', 'breathing', 'lungs'],
  back: ['back', 'spine', 'lumbar', 'sciatica', 'lower back', 'shoulder blades'],
  shoulder: ['shoulder', 'rotator cuff', 'collarbone', 'clavicle'],
  upperArm: ['bicep', 'biceps', 'tricep', 'triceps', 'upper arm'],
  elbow: ['elbow', 'tennis elbow', 'golfer'],
  forearm: ['forearm', 'typing arm'],
  wristHand: ['wrist', 'hand', 'thumb', 'finger', 'fingers', 'carpal tunnel', 'palm'],
  abdomen: ['stomach', 'belly', 'abdomen', 'gallbladder', 'gut', 'belly button', 'hernia'],
  hip: ['hip', 'groin', 'pelvis', 'pelvic'],
  thigh: ['thigh', 'hamstring', 'quad', 'quadriceps', 'femur'],
  knee: ['knee', 'kneecap', 'meniscus', 'acl'],
  calf: ['calf', 'calves', 'lower leg', 'charley horse'],
  ankleFoot: ['ankle', 'foot', 'feet', 'heel', 'toe', 'toes', 'plantar', 'bunion'],
};

/**
 * Fast, zero-latency local speech-to-symptom extraction algorithm
 */
export function extractSymptomsLocally(transcript: string, activeRegion?: string | null): VoiceExtractionResult {
  const normalizedText = transcript.toLowerCase();
  const matchedSymptomIds: string[] = [];
  const detailedMatches: SymptomMatchResult[] = [];
  let detectedRegionCounts: Record<string, number> = {};

  // Check against all symptoms
  for (const [symId, data] of Object.entries(symptomKeywords)) {
    let bestScore = 0;
    let matchedPhrase = '';

    // 1. Direct keywords check
    for (const kw of data.keywords) {
      if (normalizedText.includes(kw.toLowerCase())) {
        const score = kw.length >= 10 ? 95 : 85;
        if (score > bestScore) {
          bestScore = score;
          matchedPhrase = kw;
        }
      }
    }

    // 2. Colloquial synonyms check
    for (const syn of data.synonyms) {
      if (normalizedText.includes(syn.toLowerCase())) {
        if (98 > bestScore) {
          bestScore = 98;
          matchedPhrase = syn;
        }
      }
    }

    // 3. Fallback token-based check
    if (bestScore === 0) {
      const words = normalizedText.split(/\s+/);
      for (const kw of data.keywords) {
        const kwParts = kw.toLowerCase().split(/\s+/);
        if (kwParts.length > 1) {
          const matchCount = kwParts.filter(p => words.includes(p)).length;
          if (matchCount >= 2 && matchCount / kwParts.length >= 0.7) {
            bestScore = 75;
            matchedPhrase = kw;
            break;
          }
        }
      }
    }

    if (bestScore > 0) {
      // Find symptom name in regionSymptoms
      let symptomName = symId;
      const list = regionSymptoms[data.region] || [];
      const found = list.find(s => s.id === symId);
      if (found) {
        symptomName = found.name;
      }

      // Bonus if current active region matches
      let confidence = bestScore;
      if (activeRegion && data.region === activeRegion) {
        confidence = Math.min(100, confidence + 5);
      }

      matchedSymptomIds.push(symId);
      detailedMatches.push({
        symptomId: symId,
        symptomName,
        region: data.region,
        confidence,
        matchedPhrase,
      });

      detectedRegionCounts[data.region] = (detectedRegionCounts[data.region] || 0) + 1;
    }
  }

  // Also determine if transcript strongly suggests an anatomical region
  for (const [reg, patterns] of Object.entries(regionNamePatterns)) {
    for (const pat of patterns) {
      if (normalizedText.includes(pat)) {
        detectedRegionCounts[reg] = (detectedRegionCounts[reg] || 0) + 2;
      }
    }
  }

  // Sort detected regions by count
  let suggestedRegion: string | undefined;
  const sortedRegions = Object.entries(detectedRegionCounts).sort((a, b) => b[1] - a[1]);
  if (sortedRegions.length > 0 && sortedRegions[0][1] >= 2) {
    suggestedRegion = sortedRegions[0][0];
  }

  // Generate friendly summary
  let summaryText = '';
  if (detailedMatches.length === 0) {
    summaryText = "No direct clinical symptoms identified from speech. Try describing specific locations or sensations (e.g., 'fluttering heart', 'sharp heel pain', 'throbbing headache').";
  } else {
    summaryText = `Identified ${detailedMatches.length} matching symptom${detailedMatches.length > 1 ? 's' : ''} based on your description.`;
  }

  return {
    matchedSymptomIds,
    detailedMatches,
    suggestedRegion,
    summaryText,
  };
}

/**
 * Enhanced AI Symptom Extraction using Gemini API
 * Augments the local dictionary with advanced clinical understanding of patient descriptions
 */
export async function extractSymptomsWithGemini(
  transcript: string, 
  activeRegion?: string | null
): Promise<VoiceExtractionResult> {
  // First run local extraction immediately
  const localResult = extractSymptomsLocally(transcript, activeRegion);

  if (!process.env.GEMINI_API_KEY || !transcript.trim()) {
    return localResult;
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    // Provide available catalog for high-precision extraction
    const relevantSymptoms = Object.entries(regionSymptoms).flatMap(([reg, syms]) => 
      syms.map(s => ({ id: s.id, name: s.name, region: reg, description: s.description }))
    );

    const prompt = `You are a medical intake specialist matching patient verbal pain descriptions to a catalog of clinical symptoms.
Patient transcript: "${transcript}"
${activeRegion ? `Active anatomical region: ${activeRegion}` : ''}

Available symptom catalog:
${JSON.stringify(relevantSymptoms.slice(0, 45).map(s => ({ id: s.id, name: s.name, region: s.region })))}

Return ONLY a valid JSON object with:
{
  "matchedSymptomIds": ["symptom-id-1", "symptom-id-2"],
  "suggestedRegion": "chest" // the most prominent body region or empty
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        temperature: 0.1,
      }
    });

    const responseText = response.text?.trim();
    if (responseText) {
      const parsed = JSON.parse(responseText);
      if (Array.isArray(parsed.matchedSymptomIds)) {
        // Merge with local matches
        const allIds = Array.from(new Set([...localResult.matchedSymptomIds, ...parsed.matchedSymptomIds]));
        
        // Filter to valid IDs
        const validIds = allIds.filter(id => symptomKeywords[id] !== undefined);
        
        const detailedMatches: SymptomMatchResult[] = validIds.map(id => {
          const existing = localResult.detailedMatches.find(m => m.symptomId === id);
          if (existing) return existing;
          const reg = symptomKeywords[id]?.region || 'chest';
          const list = regionSymptoms[reg] || [];
          const s = list.find(item => item.id === id);
          return {
            symptomId: id,
            symptomName: s?.name || id,
            region: reg,
            confidence: 90,
            matchedPhrase: 'AI Clinical Analysis',
          };
        });

        return {
          matchedSymptomIds: validIds,
          detailedMatches,
          suggestedRegion: parsed.suggestedRegion || localResult.suggestedRegion,
          summaryText: `AI identified ${validIds.length} clinical symptom tag${validIds.length === 1 ? '' : 's'} from your speech.`,
        };
      }
    }
  } catch (err) {
    console.warn("Gemini voice symptom parsing fallback to local matcher:", err);
  }

  return localResult;
}
