export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  fullSpecialty: string; // Full specialty as requested
  category: string;
  location: string;
  officeAddress: string; // Office address as requested
  availability: string;
  rating: number; // Patient ratings as requested
  reviewCount: number;
  ratingBreakdown: {
    bedside: number;
    communication: number;
    punctuality: number;
  };
  matchScore: number;
  image: string;
  bodyParts: string[];
  symptomFocus: string[]; // Targeted symptom IDs for dynamic matching
  bio: string;
  aboutMe: string; // Brief 'about me' section as requested
  experience: number; // Years of experience as requested
  education: string;
  certifications: string[];
  insurances: string[];
  languages: string[];
  phone: string;
  featuredProcedures: string[];
}

export interface Symptom {
  id: string;
  name: string;
  description: string;
  urgency: 'routine' | 'moderate' | 'urgent';
  prevalence: string;
  category: string;
}

export const regionSymptoms: Record<string, Symptom[]> = {
  head: [
    { id: 'migraine-aura', name: 'Throbbing Migraine & Visual Aura', description: 'Intense unilateral pulsating pain with light sensitivity or ocular scintillations', urgency: 'moderate', prevalence: 'High', category: 'Neurology' },
    { id: 'tension-headache', name: 'Tension Banding & Scalp Tenderness', description: 'Constricting band-like pressure across forehead and back of scalp', urgency: 'routine', prevalence: 'Very High', category: 'Wellness' },
    { id: 'vertigo-dizziness', name: 'Vertigo, Dizziness & Equilibrium Loss', description: 'Spinning sensation provoked by head turning or positional changes', urgency: 'moderate', prevalence: 'Moderate', category: 'Neurology' },
    { id: 'facial-numbness', name: 'Trigeminal Nerve Pain or Facial Tingling', description: 'Electric shock-like sensations or unilateral numbness across cheek/jaw', urgency: 'urgent', prevalence: 'Moderate', category: 'Neurology' },
    { id: 'sinus-pressure', name: 'Sinus Congestion & Mid-Face Heaviness', description: 'Frontal sinus pressure, maxillary tenderness, and nasal blockage', urgency: 'routine', prevalence: 'High', category: 'Primary Care' },
    { id: 'brain-fog', name: 'Cognitive Fatigue & Episodic Brain Fog', description: 'Mental cloudiness, delayed recall, and trouble focusing under stress', urgency: 'routine', prevalence: 'Moderate', category: 'Wellness' },
  ],
  neck: [
    { id: 'cervical-radiculopathy', name: 'Cervical Radiculopathy / Shooting Arm Pain', description: 'Compressed cervical nerve root causing electric radiating pain down arm', urgency: 'moderate', prevalence: 'High', category: 'Orthopedics' },
    { id: 'neck-stiffness', name: 'Chronic Cervical Stiffness & Range Loss', description: 'Inability to look over shoulder or rotate neck without muscular catch', urgency: 'routine', prevalence: 'Very High', category: 'Orthopedics' },
    { id: 'whiplash-spasm', name: 'Traumatic Whiplash & Deep Trapezius Spasm', description: 'Acute muscular spasm and hyperflexion stiffness following deceleration', urgency: 'moderate', prevalence: 'Moderate', category: 'Orthopedics' },
    { id: 'thyroid-globus', name: 'Thyroid Fullness or Globus Sensation', description: 'Swallowing discomfort, anterior neck pressure, or palpable gland fullness', urgency: 'moderate', prevalence: 'Moderate', category: 'Primary Care' },
    { id: 'occipital-neuralgia', name: 'Occipital Neuralgia at Skull Base', description: 'Piercing or aching pain radiating from upper cervical vertebrae to crown', urgency: 'moderate', prevalence: 'Moderate', category: 'Neurology' },
  ],
  shoulder: [
    { id: 'rotator-cuff-tear', name: 'Rotator Cuff Tear & Weak Overhead Reach', description: 'Supraspinatus weakness, painful arc between 60°-120°, and night ache', urgency: 'moderate', prevalence: 'High', category: 'Orthopedics' },
    { id: 'frozen-shoulder', name: 'Adhesive Capsulitis (Frozen Shoulder)', description: 'Severe global loss of passive and active glenohumeral rotation', urgency: 'moderate', prevalence: 'Moderate', category: 'Orthopedics' },
    { id: 'ac-joint-pain', name: 'AC Joint Separation & Clavicle Point Pain', description: 'Localized tenderness at the top of the shoulder step-off joint', urgency: 'routine', prevalence: 'Moderate', category: 'Orthopedics' },
    { id: 'shoulder-clicking', name: 'Labral Clicking & Recurrent Subluxation', description: 'Catching sensation or feeling that the shoulder is slipping out of socket', urgency: 'moderate', prevalence: 'Moderate', category: 'Orthopedics' },
    { id: 'shoulder-bursitis', name: 'Subacromial Bursitis & Sleep Disruption', description: 'Deep burning ache exacerbated when sleeping on the affected side', urgency: 'routine', prevalence: 'Very High', category: 'Wellness' },
  ],
  upperArm: [
    { id: 'biceps-tendonitis', name: 'Biceps Tendinopathy / Anterior Groove Pain', description: 'Anterior humeral aching aggravated by lifting or forearm flexion', urgency: 'routine', prevalence: 'High', category: 'Orthopedics' },
    { id: 'triceps-strain', name: 'Triceps Rupture or Posterior Extension Pain', description: 'Tenderness at the back of the arm with resisted elbow straightening', urgency: 'moderate', prevalence: 'Moderate', category: 'Orthopedics' },
    { id: 'brachial-tingling', name: 'Brachial Plexus Tingling & Arm Heaviness', description: 'Diffuse tingling or burning traveling down the medial or lateral arm', urgency: 'moderate', prevalence: 'Moderate', category: 'Neurology' },
  ],
  elbow: [
    { id: 'tennis-elbow', name: 'Tennis Elbow (Lateral Epicondylalgia)', description: 'Sharp pain on outer elbow when gripping objects or typing', urgency: 'routine', prevalence: 'Very High', category: 'Orthopedics' },
    { id: 'golfers-elbow', name: 'Golfer’s Elbow (Medial Epicondylalgia)', description: 'Pain on the inner bony prominence worsened by wrist flexion', urgency: 'routine', prevalence: 'High', category: 'Orthopedics' },
    { id: 'cubital-tunnel', name: 'Cubital Tunnel Ulnar Nerve Tingling', description: 'Numbness and pins-and-needles in the ring and pinky fingers', urgency: 'moderate', prevalence: 'High', category: 'Neurology' },
    { id: 'olecranon-bursitis', name: 'Olecranon Bursitis (Swollen Fluid Sac)', description: 'Goose-egg swelling and tenderness at the bony tip of the elbow', urgency: 'routine', prevalence: 'Moderate', category: 'Primary Care' },
  ],
  forearm: [
    { id: 'forearm-rsi', name: 'Repetitive Strain & Forearm Compartment Tightness', description: 'Chronic tightness and burning along the extensor muscle bellies', urgency: 'routine', prevalence: 'Very High', category: 'Wellness' },
    { id: 'pronator-syndrome', name: 'Pronator Teres Median Nerve Pinch', description: 'Deep forearm ache mimicking carpal tunnel with proximal sensitivity', urgency: 'moderate', prevalence: 'Moderate', category: 'Neurology' },
  ],
  wristHand: [
    { id: 'carpal-tunnel', name: 'Carpal Tunnel Syndrome (Median Nerve)', description: 'Nocturnal numbness in thumb, index, and middle finger waking you up', urgency: 'moderate', prevalence: 'Very High', category: 'Neurology' },
    { id: 'de-quervains', name: 'De Quervain’s Tenosynovitis (Thumb Base)', description: 'Severe pain on radial wrist with thumb grasping or pinching', urgency: 'routine', prevalence: 'High', category: 'Orthopedics' },
    { id: 'trigger-finger', name: 'Trigger Finger / Tendon Sheath Catching', description: 'Finger locking into flexion and snapping open with a painful pop', urgency: 'routine', prevalence: 'High', category: 'Orthopedics' },
    { id: 'thumb-arthritis', name: 'Basal Thumb CMC Joint Osteoarthritis', description: 'Aching deep in the base of the thumb when opening jars or turning keys', urgency: 'routine', prevalence: 'High', category: 'Orthopedics' },
    { id: 'ganglion-cyst', name: 'Dorsal Wrist Ganglion Cyst', description: 'Visible rounded fluid-filled bump causing wrist extension discomfort', urgency: 'routine', prevalence: 'Moderate', category: 'Primary Care' },
  ],
  chest: [
    { id: 'heart-palpitations', name: 'Palpitations & Arrhythmia Flutters', description: 'Skipped beats, racing pulse, or fluttering sensations in chest', urgency: 'moderate', prevalence: 'High', category: 'Cardiology' },
    { id: 'exertional-tightness', name: 'Exertional Pressure & Substernal Tightness', description: 'Heavy squeezing chest sensation brought on by walking uphill or exertion', urgency: 'urgent', prevalence: 'High', category: 'Cardiology' },
    { id: 'dyspnea-shortness-breath', name: 'Dyspnea / Shortness of Breath at Rest', description: 'Air hunger or difficulty taking a full breath without wheezing', urgency: 'urgent', prevalence: 'High', category: 'Cardiology' },
    { id: 'costochondritis', name: 'Costochondritis / Ribcage Wall Tenderness', description: 'Sharp localized pain over sternocostal junctions reproducible by palpation', urgency: 'routine', prevalence: 'High', category: 'Primary Care' },
    { id: 'gerd-chest-burn', name: 'Acid Reflux / Esophageal Spasm Mimic', description: 'Burning retrosternal discomfort radiating toward throat after meals', urgency: 'routine', prevalence: 'Very High', category: 'Primary Care' },
  ],
  abdomen: [
    { id: 'epigastric-gerd', name: 'Epigastric Burning & Acid Hypersecretion', description: 'Gnawing upper abdominal pain relieved temporarily by antacids', urgency: 'routine', prevalence: 'Very High', category: 'Primary Care' },
    { id: 'biliary-colic', name: 'Right Upper Quadrant Biliary Colic', description: 'Episodic post-fatty meal pain radiating toward right shoulder blade', urgency: 'urgent', prevalence: 'Moderate', category: 'Primary Care' },
    { id: 'ibs-bloating', name: 'Chronic Bloating, Cramping & Motility Issues', description: 'Persistent distension, fluctuating bowel habits, and visceral hypersensitivity', urgency: 'routine', prevalence: 'High', category: 'Wellness' },
    { id: 'hernia-bulge', name: 'Inguinal or Umbilical Hernia Bulge', description: 'Palpable protrusion that becomes prominent when coughing or standing', urgency: 'moderate', prevalence: 'Moderate', category: 'Orthopedics' },
  ],
  back: [
    { id: 'lumbar-sciatica', name: 'Lumbar Disc Herniation with Sciatica', description: 'L4-S1 nerve root compression shooting through buttock down to calf/foot', urgency: 'moderate', prevalence: 'High', category: 'Orthopedics' },
    { id: 'spinal-stenosis', name: 'Lumbar Spinal Stenosis / Neurogenic Claudication', description: 'Bilateral leg heaviness relieved only by bending forward or sitting', urgency: 'moderate', prevalence: 'High', category: 'Orthopedics' },
    { id: 'acute-back-spasm', name: 'Acute Erector Spinae Spasm & Inability to Stand', description: 'Sudden lumbar muscle guarding locking trunk in tilted posture', urgency: 'moderate', prevalence: 'Very High', category: 'Wellness' },
    { id: 'si-joint-dysfunction', name: 'Sacroiliac (SI) Joint Shear & Pelvic Aches', description: 'Unilateral low back ache aggravated by sit-to-stand transitions', urgency: 'routine', prevalence: 'High', category: 'Orthopedics' },
    { id: 'thoracic-posture', name: 'Mid-Thoracic Postural Kyphosis & Rhomboid Pain', description: 'Aching between shoulder blades from prolonged computer work', urgency: 'routine', prevalence: 'Very High', category: 'Wellness' },
  ],
  hip: [
    { id: 'hip-osteoarthritis', name: 'Hip Osteoarthritis & Deep Groin Stiffness', description: 'Gradual loss of internal hip rotation with morning groin pain during first steps', urgency: 'moderate', prevalence: 'High', category: 'Orthopedics' },
    { id: 'hip-labral-tear', name: 'Acetabular Labral Tear / Catching in Joint', description: 'Sharp anterior hip pain or clicking sensation during squats or pivoting', urgency: 'moderate', prevalence: 'Moderate', category: 'Orthopedics' },
    { id: 'trochanteric-bursitis', name: 'Greater Trochanteric Bursitis (Lateral Hip)', description: 'Point tenderness directly over outer hip bone when lying on side', urgency: 'routine', prevalence: 'Very High', category: 'Orthopedics' },
    { id: 'it-band-friction', name: 'IT Band Snapping & Lateral Pelvic Tightness', description: 'Audible or palpable snap of iliotibial tract over the pelvic rim', urgency: 'routine', prevalence: 'Moderate', category: 'Wellness' },
  ],
  thigh: [
    { id: 'hamstring-strain', name: 'Hamstring Muscle Strain & High Gluteal Pull', description: 'Sudden pulling sensation or deep ache in posterior thigh during sprinting/walking', urgency: 'routine', prevalence: 'High', category: 'Orthopedics' },
    { id: 'quad-tendonitis', name: 'Quadriceps Tendinopathy / Thigh Heaviness', description: 'Anterior thigh muscle soreness and stiffness above the patellar tendon', urgency: 'routine', prevalence: 'Moderate', category: 'Orthopedics' },
    { id: 'meralgia-paresthetica', name: 'Meralgia Paresthetica (Lateral Cutaneous Nerve)', description: 'Burning, numbness, or hypersensitivity across outer front of thigh', urgency: 'moderate', prevalence: 'Moderate', category: 'Neurology' },
  ],
  knee: [
    { id: 'meniscus-tear', name: 'Meniscal Tear & Joint Line Catching', description: 'Twisting injury causing joint effusion, locking, or joint-line tenderness', urgency: 'moderate', prevalence: 'High', category: 'Orthopedics' },
    { id: 'acl-instability', name: 'ACL / Collateral Ligament Instability', description: 'Knee giving way during deceleration, pivoting, or descending stairs', urgency: 'urgent', prevalence: 'High', category: 'Orthopedics' },
    { id: 'patellofemoral-pain', name: 'Patellofemoral Runner’s Knee & Crepitus', description: 'Grinding sensations and anterior patella aching after sitting or downhill hiking', urgency: 'routine', prevalence: 'Very High', category: 'Orthopedics' },
    { id: 'knee-osteoarthritis', name: 'Tricompartmental Knee Osteoarthritis', description: 'Progressive cartilage wear causing joint space narrowing and morning stiffness', urgency: 'moderate', prevalence: 'High', category: 'Orthopedics' },
    { id: 'bakers-cyst', name: 'Baker’s (Popliteal) Cyst Behind Knee', description: 'Tight swelling in popliteal fossa causing difficulty bending knee fully', urgency: 'routine', prevalence: 'Moderate', category: 'Primary Care' },
  ],
  calf: [
    { id: 'tennis-leg-tear', name: 'Medial Gastrocnemius Tear ("Tennis Leg")', description: 'Sudden stabbing snap in middle calf resembling being kicked from behind', urgency: 'moderate', prevalence: 'Moderate', category: 'Orthopedics' },
    { id: 'dvt-calf-swelling', name: 'Deep Vein Thrombosis (DVT) Warning Signs', description: 'Unilateral calf edema, warmth, deep aching, and erythema', urgency: 'urgent', prevalence: 'Moderate', category: 'Cardiology' },
    { id: 'nocturnal-cramps', name: 'Nocturnal Calf Cramping & Restless Sensations', description: 'Violent nighttime calf spasms disrupting sleep cycle', urgency: 'routine', prevalence: 'Very High', category: 'Wellness' },
    { id: 'achilles-strain-calf', name: 'Soleus & Distal Achilles Myotendinous Tightness', description: 'Morning stiffness and pulling sensation near the lower third of the leg', urgency: 'routine', prevalence: 'High', category: 'Orthopedics' },
  ],
  ankleFoot: [
    { id: 'plantar-fasciitis', name: 'Plantar Fasciitis / Morning Heel Stab', description: 'Excruciating sharp pain at calcaneus on first stepping out of bed', urgency: 'routine', prevalence: 'Very High', category: 'Orthopedics' },
    { id: 'ankle-sprain-instability', name: 'Lateral Ankle Ligament Sprain / ATFL Laxity', description: 'Inversion rollover injury with persistent wobble and talocrural tenderness', urgency: 'moderate', prevalence: 'Very High', category: 'Orthopedics' },
    { id: 'achilles-tendinopathy', name: 'Achilles Tendinopathy & Retrocalcaneal Bursitis', description: 'Thickened tendon sheath with burning pain during push-off phase of gait', urgency: 'moderate', prevalence: 'High', category: 'Orthopedics' },
    { id: 'mortons-neuroma', name: 'Morton’s Neuroma (Intermetatarsal Burning)', description: 'Electric burning pain between 3rd and 4th metatarsal heads like walking on a marble', urgency: 'routine', prevalence: 'Moderate', category: 'Orthopedics' },
    { id: 'bunion-hallux', name: 'Hallux Valgus Bunion Deformity & Pain', description: 'Medial deviation of 1st MTP joint with redness and shoewear pressure', urgency: 'routine', prevalence: 'High', category: 'Orthopedics' },
  ],
};

export const doctors: Doctor[] = [
  // CARDIOLOGY & VASCULAR SPECIALISTS
  {
    id: 'doc-101',
    name: 'Dr. Sarah Miller, MD, FACC',
    specialty: 'Cardiologist',
    fullSpecialty: 'Board-Certified Interventional Cardiologist & Cardiovascular Disease Specialist',
    category: 'cardiology',
    location: 'Swedish Medical Center Campus, Englewood',
    officeAddress: '501 E Hampden Ave, Suite 320, Englewood, CO 80113',
    availability: 'Available Today',
    rating: 4.9,
    reviewCount: 214,
    ratingBreakdown: { bedside: 4.9, communication: 5.0, punctuality: 4.8 },
    matchScore: 97,
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300&h=300',
    bodyParts: ['chest', 'calf'],
    symptomFocus: ['heart-palpitations', 'exertional-tightness', 'dyspnea-shortness-breath', 'dvt-calf-swelling', 'costochondritis'],
    bio: 'Fellowship-trained at Johns Hopkins, Dr. Miller is a renowned interventional cardiologist specializing in coronary artery revascularization, structural heart interventions, and preventive cardiac wellness across the South Denver region.',
    aboutMe: 'I believe that optimal cardiovascular health begins with truly listening to what patients feel in their everyday lives. Growing up in Colorado, I appreciate how deeply our active community values endurance and vitality. Whether addressing an unexpected arrhythmia or navigating coronary disease, my philosophy combines precision diagnostics with compassionate, transparent dialogue so you never feel alone in your recovery.',
    experience: 19,
    education: 'Johns Hopkins School of Medicine (MD); Massachusetts General Hospital (Cardiology Fellowship)',
    certifications: ['American Board of Internal Medicine (Cardiovascular Disease)', 'National Board of Echocardiography (FACC)'],
    insurances: ['UnitedHealthcare', 'Anthem BlueCross BlueShield', 'Aetna', 'Cigna', 'Medicare Choice'],
    languages: ['English', 'Spanish'],
    phone: '(303) 788-5000',
    featuredProcedures: ['Cardiac Catheterization', 'Coronary Angioplasty & Stenting', 'Echocardiography', 'Holter Rhythm Analysis'],
  },
  {
    id: 'doc-102',
    name: 'Dr. James Chen, MD, FHRS',
    specialty: 'Cardiac Electrophysiologist',
    fullSpecialty: 'Fellowship-Trained Cardiac Electrophysiologist & Heart Rhythm Specialist',
    category: 'cardiology',
    location: 'Sky Ridge Medical Center, Lone Tree',
    officeAddress: '10103 RidgeGate Pkwy, Suite 212, Lone Tree, CO 80124',
    availability: 'Next Available: Tomorrow',
    rating: 4.8,
    reviewCount: 178,
    ratingBreakdown: { bedside: 4.8, communication: 4.9, punctuality: 4.7 },
    matchScore: 94,
    image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=300&h=300',
    bodyParts: ['chest'],
    symptomFocus: ['heart-palpitations', 'exertional-tightness', 'dyspnea-shortness-breath'],
    bio: 'Leading innovator in catheter ablation for atrial fibrillation and complex ventricular arrhythmias, Dr. Chen serves south metropolitan Denver with high-precision electrophysiology interventions.',
    aboutMe: 'Arrhythmias can be frightening and disruptive. My goal is to demystify complex electrical cardiac patterns using state-of-the-art 3D mapping and minimally invasive ablation techniques. I partner closely with patients to restore their natural rhythm and rebuild confidence in their hearts.',
    experience: 16,
    education: 'Stanford University School of Medicine (MD); Cleveland Clinic (Electrophysiology Fellowship)',
    certifications: ['ABIM Board-Certified in Clinical Cardiac Electrophysiology', 'Fellow of the Heart Rhythm Society (FHRS)'],
    insurances: ['Anthem BlueCross', 'UnitedHealthcare', 'Kaiser Permanente Multi-Plan', 'Medicare'],
    languages: ['English', 'Mandarin'],
    phone: '(303) 689-5300',
    featuredProcedures: ['3D Catheter Ablation', 'Pacemaker & ICD Implantation', 'Atrial Fibrillation Management'],
  },

  // ORTHOPEDIC & SPINE SURGEONS
  {
    id: 'doc-201',
    name: 'Dr. Marcus Vance, MD, FAAOS',
    specialty: 'Orthopedic Spine Surgeon',
    fullSpecialty: 'Board-Certified Orthopedic Spine & Minimally Invasive Lumbar Reconstruction Surgeon',
    category: 'orthopedics',
    location: 'Inverness Spine & Joint Pavilion, Centennial',
    officeAddress: '8200 E Belleview Ave, Suite 410W, Greenwood Village, CO 80111',
    availability: 'Available Today',
    rating: 4.95,
    reviewCount: 289,
    ratingBreakdown: { bedside: 5.0, communication: 4.9, punctuality: 4.9 },
    matchScore: 98,
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300&h=300',
    bodyParts: ['back', 'neck', 'hip'],
    symptomFocus: ['lumbar-sciatica', 'spinal-stenosis', 'acute-back-spasm', 'si-joint-dysfunction', 'cervical-radiculopathy', 'neck-stiffness'],
    bio: 'Pioneering spine surgeon with extensive fellowship training in robotic-navigated microdiscectomy, motion-preserving disc replacement, and complex scoliosis reconstruction throughout the Front Range.',
    aboutMe: 'Surgery is always the last resort. For over two decades in South Denver, I have dedicated myself to exhausting conservative options like physical restoration, nerve modulation, and targeted physical medicine. When surgery is truly necessary, our robotic micro-decompression techniques achieve rapid return to mountain hiking, skiing, and pain-free living.',
    experience: 22,
    education: 'Columbia University Vagelos College of Physicians and Surgeons; Hospital for Special Surgery (Spine Fellowship)',
    certifications: ['American Board of Orthopaedic Surgery (ABOS)', 'Fellow of the American Academy of Orthopaedic Surgeons (FAAOS)'],
    insurances: ['Aetna Choice', 'Anthem BCBS', 'Cigna Open Access', 'UnitedHealthcare PPO', 'Medicare'],
    languages: ['English'],
    phone: '(303) 790-1800',
    featuredProcedures: ['Robotic-Assisted Microdiscectomy', 'Lumbar Decompression', 'Cervical Artificial Disc Replacement', 'SI Joint Fusion'],
  },
  {
    id: 'doc-202',
    name: 'Dr. Elena Rostova, MD',
    specialty: 'Joint & Sports Orthopedics',
    fullSpecialty: 'Board-Certified Sports Medicine Specialist & Adult Hip/Knee Reconstruction Surgeon',
    category: 'orthopedics',
    location: 'Cherry Creek Orthopedic Institute, Denver',
    officeAddress: '2490 W 26th Ave, Suite 300A, Denver, CO 80211',
    availability: 'Available in 2 days',
    rating: 4.9,
    reviewCount: 195,
    ratingBreakdown: { bedside: 4.9, communication: 4.8, punctuality: 4.9 },
    matchScore: 96,
    image: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&q=80&w=300&h=300',
    bodyParts: ['hip', 'knee', 'thigh', 'shoulder'],
    symptomFocus: ['hip-osteoarthritis', 'hip-labral-tear', 'trochanteric-bursitis', 'meniscus-tear', 'acl-instability', 'patellofemoral-pain', 'knee-osteoarthritis', 'rotator-cuff-tear', 'hamstring-strain'],
    bio: 'Former collegiate team physician specializing in robotic total knee and anterior total hip replacements, arthroscopic rotator cuff restoration, and biologic joint preservation.',
    aboutMe: 'As a passionate trail runner and Colorado native, I understand how devastating joint pain can be to your lifestyle and mental well-being. My practice is founded on individualized biomechanical analysis and muscle-sparing surgical approaches that allow patients to walk comfortably within hours after joint reconstruction.',
    experience: 14,
    education: 'University of Washington School of Medicine; Rush University Medical Center (Joint Fellowship)',
    certifications: ['American Board of Orthopaedic Surgery', 'Subspecialty Certificate in Orthopaedic Sports Medicine'],
    insurances: ['Anthem BlueCross', 'UnitedHealthcare', 'Bright Health', 'Cigna', 'Medicare'],
    languages: ['English', 'Russian'],
    phone: '(303) 860-7000',
    featuredProcedures: ['Direct Anterior Hip Replacement', 'Mako Robotic Total Knee', 'ACL Reconstruction', 'Shoulder Arthroscopy'],
  },
  {
    id: 'doc-203',
    name: 'Dr. Brandon Cole, MD',
    specialty: 'Hand & Upper Extremity Specialist',
    fullSpecialty: 'Fellowship-Trained Hand, Wrist & Microsurgical Orthopedic Surgeon',
    category: 'orthopedics',
    location: 'Highlands Ranch Medical Center, Highlands Ranch',
    officeAddress: '1500 Park Central Dr, Suite 220, Highlands Ranch, CO 80129',
    availability: 'Available Today',
    rating: 4.85,
    reviewCount: 142,
    ratingBreakdown: { bedside: 4.9, communication: 4.9, punctuality: 4.7 },
    matchScore: 93,
    image: 'https://images.unsplash.com/photo-1537368910025-bc008f3416ef?auto=format&fit=crop&q=80&w=300&h=300',
    bodyParts: ['wristHand', 'elbow', 'forearm', 'upperArm'],
    symptomFocus: ['carpal-tunnel', 'de-quervains', 'trigger-finger', 'thumb-arthritis', 'tennis-elbow', 'golfers-elbow', 'cubital-tunnel', 'biceps-tendonitis'],
    bio: 'Dedicated exclusively to disorders of the hand, wrist, and forearm, Dr. Cole is recognized for endoscopic carpal tunnel release, thumb basal joint reconstruction, and delicate tendon repairs.',
    aboutMe: 'Our hands are how we work, touch loved ones, create art, and navigate every hour of the day. Hand pain diminishes dignity and autonomy quickly. I take pride in providing gentle, minimally invasive solutions that restore dexterity without prolonged recovery.',
    experience: 12,
    education: 'University of Colorado Anschutz Medical Campus (MD); Indiana Hand to Shoulder Center (Fellowship)',
    certifications: ['ABOS Subspecialty Certificate in Surgery of the Hand', 'American Board of Orthopaedic Surgery'],
    insurances: ['UnitedHealthcare', 'Anthem BCBS', 'Cigna', 'Humana', 'Medicare'],
    languages: ['English'],
    phone: '(303) 683-1000',
    featuredProcedures: ['Endoscopic Carpal Tunnel Release', 'Trigger Finger Release', 'CMC Arthoplasty', 'Tennis Elbow Debridement'],
  },
  {
    id: 'doc-204',
    name: 'Dr. Rachel Zimmerman, DPM, FACFAS',
    specialty: 'Foot & Ankle Surgeon',
    fullSpecialty: 'Board-Certified Reconstructive Foot & Ankle Podiatric Surgeon',
    category: 'orthopedics',
    location: 'Littleton Adventist Hospital Campus, Littleton',
    officeAddress: '7700 S Broadway, Suite 105, Littleton, CO 80122',
    availability: 'Available in 3 days',
    rating: 4.9,
    reviewCount: 167,
    ratingBreakdown: { bedside: 5.0, communication: 4.9, punctuality: 4.8 },
    matchScore: 95,
    image: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&q=80&w=300&h=300',
    bodyParts: ['ankleFoot', 'calf'],
    symptomFocus: ['plantar-fasciitis', 'ankle-sprain-instability', 'achilles-tendinopathy', 'mortons-neuroma', 'bunion-hallux', 'achilles-strain-calf', 'tennis-leg-tear'],
    bio: 'Recognized expert in complex ankle ligament stabilization, custom orthotics, regenerative Achilles treatments, and minimally invasive bunion correction.',
    aboutMe: 'Foot and ankle pain should never be accepted as just a normal part of aging or running. Every foot structure is unique. My practice provides an empathetic environment where we tailor orthotic casting, shockwave therapy, and precision surgical repair so you can step comfortably every day.',
    experience: 15,
    education: 'Dr. William M. Scholl College of Podiatric Medicine; Swedish Foot & Ankle Residency Program',
    certifications: ['Fellow of the American College of Foot and Ankle Surgeons (FACFAS)', 'Board Certified in Reconstructive Rearfoot/Ankle Surgery'],
    insurances: ['Aetna', 'Anthem BlueCross', 'UnitedHealthcare', 'Medicare Choice'],
    languages: ['English', 'German'],
    phone: '(303) 798-2020',
    featuredProcedures: ['Extracorporeal Shockwave Therapy (ESWT)', 'Lapiplasty 3D Bunion Correction', 'Lateral Ankle Ligament Repair (Brostrom)'],
  },

  // NEUROLOGY & BRAIN HEALTH
  {
    id: 'doc-301',
    name: 'Dr. Lisa Wilson, MD, FAAN',
    specialty: 'Neurologist',
    fullSpecialty: 'Board-Certified Adult Neurologist & Headache Medicine / Neurovascular Specialist',
    category: 'neurology',
    location: 'Porter Adventist Neurosciences Clinic, Denver',
    officeAddress: '2535 S Downing St, Suite 440, Denver, CO 80210',
    availability: 'Next Available: Monday',
    rating: 4.92,
    reviewCount: 230,
    ratingBreakdown: { bedside: 4.9, communication: 5.0, punctuality: 4.8 },
    matchScore: 97,
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300&h=300',
    bodyParts: ['head', 'neck', 'back'],
    symptomFocus: ['migraine-aura', 'tension-headache', 'vertigo-dizziness', 'facial-numbness', 'brain-fog', 'occipital-neuralgia', 'cervical-radiculopathy'],
    bio: 'Director of South Denver Comprehensive Headache and Neuro-Interventional Center, Dr. Wilson is a celebrated clinician pioneering CGRP migraine therapies, cranial Botox, and vestibular rehab.',
    aboutMe: 'Living with debilitating migraines, vertigo, or facial pain can feel incredibly isolating. My mission is to validate each patient’s experience, conduct thorough neuro-diagnostic investigations, and build a multi-modal preventative strategy that restores peace and clarity to everyday life.',
    experience: 18,
    education: 'Yale School of Medicine; Brigham and Women’s Hospital / Harvard Medical School (Neurology)',
    certifications: ['American Board of Psychiatry and Neurology (ABPN)', 'UCNS Subspecialty Certification in Headache Medicine', 'Fellow of the American Academy of Neurology (FAAN)'],
    insurances: ['UnitedHealthcare', 'Anthem BCBS', 'Cigna', 'Aetna', 'Medicare'],
    languages: ['English', 'French'],
    phone: '(303) 778-5555',
    featuredProcedures: ['Therapeutic Botox for Chronic Migraine', 'Occipital Nerve Blocks', 'Video Nystagmography (VNG)', 'EMG / Nerve Conduction Studies'],
  },
  {
    id: 'doc-302',
    name: 'Dr. Michael Davis, MD, PhD',
    specialty: 'Peripheral Nerve Neurologist',
    fullSpecialty: 'Fellowship-Trained Neuromuscular & Neuropathy Diagnostic Specialist',
    category: 'neurology',
    location: 'Centennial Medical Health Center, Centennial',
    officeAddress: '14200 E Arapahoe Rd, Suite 300, Centennial, CO 80112',
    availability: 'Available in 2 days',
    rating: 4.88,
    reviewCount: 156,
    ratingBreakdown: { bedside: 4.8, communication: 4.9, punctuality: 4.9 },
    matchScore: 94,
    image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=300&h=300',
    bodyParts: ['head', 'wristHand', 'elbow', 'thigh', 'calf'],
    symptomFocus: ['facial-numbness', 'carpal-tunnel', 'cubital-tunnel', 'meralgia-paresthetica', 'brachial-tingling', 'nocturnal-cramps'],
    bio: 'Specialist in electrical nerve conduction, small-fiber peripheral neuropathy, and entrapment syndromes affecting the limbs and spine across the Denver metro area.',
    aboutMe: 'Neurological symptoms often arrive as subtle prickling, weakness, or unexplained burning. My goal is to apply rigorous neuro-electrophysiological testing to pinpoint the exact site of pathology and coordinate rapid, effective relief.',
    experience: 20,
    education: 'University of Chicago Pritzker School of Medicine; Mayo Clinic Rochester (Neuromuscular Fellowship)',
    certifications: ['American Board of Electrodiagnostic Medicine (ABEM)', 'ABPN Neurology'],
    insurances: ['Anthem BlueCross', 'Aetna', 'UnitedHealthcare', 'Medicare'],
    languages: ['English', 'German'],
    phone: '(303) 699-3000',
    featuredProcedures: ['High-Resolution Nerve Ultrasound', 'Quantitative Sensory Testing', 'Autonomic Reflex Testing'],
  },

  // PRIMARY CARE & INTERNAL MEDICINE
  {
    id: 'doc-401',
    name: 'Dr. Robert Taylor, MD',
    specialty: 'Internal Medicine Physician',
    fullSpecialty: 'Board-Certified Internal Medicine & Diagnostic Clinical Specialist',
    category: 'primary-care',
    location: 'Greenwood Village Medical Pavilion, Greenwood Village',
    officeAddress: '5600 Greenwood Plaza Blvd, Suite 250, Greenwood Village, CO 80111',
    availability: 'Available Today',
    rating: 4.94,
    reviewCount: 312,
    ratingBreakdown: { bedside: 5.0, communication: 5.0, punctuality: 4.9 },
    matchScore: 96,
    image: 'https://images.unsplash.com/photo-1537368910025-bc008f3416ef?auto=format&fit=crop&q=80&w=300&h=300',
    bodyParts: ['chest', 'abdomen', 'head', 'back', 'neck'],
    symptomFocus: ['sinus-pressure', 'costochondritis', 'gerd-chest-burn', 'epigastric-gerd', 'biliary-colic', 'thyroid-globus', 'acute-back-spasm', 'dvt-calf-swelling'],
    bio: 'With over 25 years of diagnostic leadership in South Denver, Dr. Taylor serves as a dedicated primary physician managing complex adult conditions, visceral complaints, and preventative screenings.',
    aboutMe: 'Primary care is the cornerstone of great medicine. I see my role as your healthcare quarterback and trusted partner. Whether you are dealing with unexplained abdominal pain, chest discomfort, or metabolic questions, we will get to the root cause together without rushed appointments.',
    experience: 26,
    education: 'Northwestern University Feinberg School of Medicine; Barnes-Jewish Hospital (Residency)',
    certifications: ['American Board of Internal Medicine (ABIM)', 'American College of Physicians Fellow (FACP)'],
    insurances: ['Anthem BlueCross', 'UnitedHealthcare', 'Cigna', 'Aetna', 'Medicare Choice'],
    languages: ['English'],
    phone: '(303) 770-4040',
    featuredProcedures: ['Comprehensive Diagnostic Workups', 'Advanced Lipid & Metabolic Panels', 'Preventive Cardiovascular Screenings'],
  },
  {
    id: 'doc-402',
    name: 'Dr. Emily Chen, MD',
    specialty: 'Family Medicine & Integrative Health',
    fullSpecialty: 'Board-Certified Family Physician & Integrative Medicine Clinician',
    category: 'primary-care',
    location: 'Highlands Health Center, Denver',
    officeAddress: '3400 W 32nd Ave, Suite 100, Denver, CO 80211',
    availability: 'Next Available: Tomorrow',
    rating: 4.89,
    reviewCount: 184,
    ratingBreakdown: { bedside: 4.9, communication: 4.9, punctuality: 4.8 },
    matchScore: 92,
    image: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&q=80&w=300&h=300',
    bodyParts: ['head', 'abdomen', 'chest', 'back'],
    symptomFocus: ['sinus-pressure', 'tension-headache', 'brain-fog', 'ibs-bloating', 'epigastric-gerd', 'gerd-chest-burn'],
    bio: 'Passionate family physician emphasizing lifestyle medicine, digestive wellness, nutrition optimization, and compassionate whole-person care for all ages.',
    aboutMe: 'I believe true health is not merely the absence of disease, but a vibrant state of physical and emotional balance. I take the time to examine lifestyle, stress, sleep, and nutrition alongside standard clinical pharmacology to deliver lasting outcomes.',
    experience: 13,
    education: 'Georgetown University School of Medicine; Swedish Family Medicine Residency',
    certifications: ['American Board of Family Medicine (ABFM)', 'Integrative Medicine Fellowship Certified'],
    insurances: ['Anthem BCBS', 'UnitedHealthcare', 'Cigna', 'Aetna'],
    languages: ['English', 'Mandarin'],
    phone: '(303) 433-8000',
    featuredProcedures: ['Nutritional & Microbiome Diagnostics', 'Annual Wellness & Executive Physicals', 'Stress Hormone Profiling'],
  },

  // WELLNESS & REHABILITATION
  {
    id: 'doc-501',
    name: 'Dr. Amanda Thorne, PT, DPT, OCS',
    specialty: 'Physical Medicine & Spine Rehab',
    fullSpecialty: 'Board-Certified Orthopedic Clinical Specialist & Spine Biomechanics Expert',
    category: 'wellness',
    location: 'South Denver Spine & Sports Rehab, Englewood',
    officeAddress: '3555 S Clarkson St, Suite 400, Englewood, CO 80113',
    availability: 'Available Today',
    rating: 4.97,
    reviewCount: 228,
    ratingBreakdown: { bedside: 5.0, communication: 5.0, punctuality: 4.9 },
    matchScore: 95,
    image: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&q=80&w=300&h=300',
    bodyParts: ['back', 'neck', 'shoulder', 'hip'],
    symptomFocus: ['acute-back-spasm', 'thoracic-posture', 'si-joint-dysfunction', 'neck-stiffness', 'whiplash-spasm', 'shoulder-bursitis', 'forearm-rsi', 'it-band-friction'],
    bio: 'Director of restorative orthopedic therapy specializing in dry needling, postural realignment, McKenzie spine methods, and functional reconditioning for athletes and desk professionals.',
    aboutMe: 'Movement is medicine. When your back locks or your neck throbs after a work session, passive treatments are not enough. We identify the underlying movement compensations, rebuild deep stabilizer control, and empower you with simple daily tools so you stay out of our clinic long-term.',
    experience: 16,
    education: 'Regis University (Doctor of Physical Therapy); Manual Therapy Institute (Fellowship)',
    certifications: ['ABPTS Board-Certified Orthopedic Clinical Specialist (OCS)', 'Certified Functional Dry Needling (Cert. DN)'],
    insurances: ['Anthem BlueCross', 'UnitedHealthcare', 'Cigna', 'Medicare Choice'],
    languages: ['English'],
    phone: '(303) 789-9900',
    featuredProcedures: ['Trigger Point Dry Needling', 'Instrument-Assisted Soft Tissue Mobilization (IASTM)', 'Spine Decompression Biomechanics'],
  },
  {
    id: 'doc-502',
    name: 'Dr. Kevin Patel, MD',
    specialty: 'Physical Medicine & Pain Management',
    fullSpecialty: 'Board-Certified Physiatrist & Interventional Spine Pain Specialist',
    category: 'wellness',
    location: 'Denver Tech Center Pain & Spine Center, Greenwood Village',
    officeAddress: '7800 E Orchard Rd, Suite 180, Greenwood Village, CO 80111',
    availability: 'Next Available: Tomorrow',
    rating: 4.88,
    reviewCount: 162,
    ratingBreakdown: { bedside: 4.9, communication: 4.8, punctuality: 4.9 },
    matchScore: 93,
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300&h=300',
    bodyParts: ['back', 'neck', 'hip', 'knee'],
    symptomFocus: ['lumbar-sciatica', 'acute-back-spasm', 'cervical-radiculopathy', 'si-joint-dysfunction', 'trochanteric-bursitis', 'knee-osteoarthritis'],
    bio: 'Interventional physiatrist specializing in ultrasound and fluoroscopy-guided epidural steroid injections, radiofrequency ablation, and regenerative PRP treatments.',
    aboutMe: 'Chronic pain should never dictate how you live your days. My practice combines non-opioid multimodal pharmacotherapy with ultra-precise image-guided therapies that turn off irritated nerves and promote natural tissue healing.',
    experience: 15,
    education: 'Emory University School of Medicine; Kessler Institute for Rehabilitation (Residency)',
    certifications: ['American Board of Physical Medicine & Rehabilitation', 'Subspecialty Certification in Pain Medicine'],
    insurances: ['UnitedHealthcare', 'Anthem BCBS', 'Aetna', 'Humana', 'Medicare'],
    languages: ['English', 'Gujarati', 'Hindi'],
    phone: '(303) 721-1200',
    featuredProcedures: ['Fluoroscopic Epidural Injections', 'Radiofrequency Neurotomy', 'PRP Joint Injections'],
  },

  // PEDIATRICS & ADOLESCENT HEALTH
  {
    id: 'doc-601',
    name: 'Dr. Katherine Bell, MD, FAAP',
    specialty: 'Pediatric Specialist',
    fullSpecialty: 'Board-Certified Pediatrician & Adolescent Health Specialist',
    category: 'pediatrics',
    location: 'South Denver Pediatric Health, Centennial',
    officeAddress: '9095 E Mineral Ave, Suite 150, Centennial, CO 80112',
    availability: 'Available Today',
    rating: 4.96,
    reviewCount: 260,
    ratingBreakdown: { bedside: 5.0, communication: 5.0, punctuality: 4.9 },
    matchScore: 95,
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300&h=300',
    bodyParts: ['head', 'chest', 'abdomen'],
    symptomFocus: ['sinus-pressure', 'tension-headache', 'ibs-bloating', 'costochondritis'],
    bio: 'Compassionate pediatrician trusted by South Denver families for over 17 years, focusing on pediatric respiratory wellness, allergy diagnostics, and adolescent sports physicals.',
    aboutMe: 'Caring for young patients means partnering with parents to build a nurturing foundation of safety, growth, and joy. I treat every child who steps into my office with the exact warmth, patience, and medical diligence I would want for my own family.',
    experience: 17,
    education: 'University of Pennsylvania Perelman School of Medicine; Children’s Hospital of Philadelphia (Residency)',
    certifications: ['American Board of Pediatrics (ABP)', 'Fellow of the American Academy of Pediatrics (FAAP)'],
    insurances: ['Anthem BlueCross', 'UnitedHealthcare', 'Cigna', 'Aetna', 'Colorado Medicaid / CHP+'],
    languages: ['English', 'Spanish'],
    phone: '(303) 799-8000',
    featuredProcedures: ['Pediatric Asthma & Allergy Management', 'Sports Concussion Clearance', 'Developmental Milestone Evaluations'],
  }
];

export const bodyParts = [
  { id: 'head', label: 'Cranial & Facial', cx: 200, cy: 50 },
  { id: 'neck', label: 'Cervical Spine', cx: 200, cy: 90 },
  { id: 'shoulder', label: 'Shoulder / Rotator Cuff', cx: 130, cy: 110 },
  { id: 'upperArm', label: 'Upper Arm & Bicep', cx: 120, cy: 150 },
  { id: 'elbow', label: 'Elbow Joint', cx: 110, cy: 190 },
  { id: 'forearm', label: 'Forearm & Tendons', cx: 100, cy: 230 },
  { id: 'wristHand', label: 'Wrist & Hand', cx: 90, cy: 270 },
  { id: 'chest', label: 'Thoracic / Cardiac', cx: 200, cy: 140 },
  { id: 'abdomen', label: 'Abdominal & Visceral', cx: 200, cy: 210 },
  { id: 'back', label: 'Lumbar Spine', cx: 200, cy: 210 },
  { id: 'hip', label: 'Pelvis & Hip Joint', cx: 160, cy: 280 },
  { id: 'thigh', label: 'Thigh & Femur', cx: 175, cy: 350 },
  { id: 'knee', label: 'Knee Joint', cx: 170, cy: 420 },
  { id: 'calf', label: 'Calf & Achilles', cx: 170, cy: 480 },
  { id: 'ankleFoot', label: 'Ankle & Foot', cx: 170, cy: 550 },
];

/**
 * Dynamic Doctor Matching Algorithm
 * Calculates doctor compatibility score based on:
 * 1. Base anatomical region relevance
 * 2. Active symptom match ratio & coverage
 * 3. Clinical experience weighting
 * 4. Verified patient rating boost
 */
export function calculateDoctorMatch(
  doctor: Doctor,
  selectedPart: string | null,
  selectedSymptoms: string[]
): {
  score: number;
  matchedSymptoms: string[];
  matchLevel: 'Exceptional' | 'High' | 'Strong' | 'Moderate';
  matchReason: string;
} {
  const isPartMatch = selectedPart ? doctor.bodyParts.includes(selectedPart) : true;
  let baseScore = isPartMatch ? 82 : 70;

  // Identify which selected symptoms match this doctor's focus
  const matchedSymptoms = selectedSymptoms.filter(symId => 
    doctor.symptomFocus.includes(symId)
  );

  if (selectedSymptoms.length > 0) {
    const matchRatio = matchedSymptoms.length / selectedSymptoms.length;
    
    if (matchedSymptoms.length > 0) {
      // Strong boost for directly treating the patient's selected symptoms
      const symptomBonus = Math.round(matchRatio * 12 + matchedSymptoms.length * 2);
      baseScore += symptomBonus;
    } else {
      // Penalty if patient has specific symptoms that this doctor does not specialize in
      baseScore -= 6;
    }
  }

  // Clinical Experience Bonus (up to +3 points)
  const expBonus = Math.min(3, (doctor.experience - 10) * 0.2);
  baseScore += expBonus;

  // Patient Rating Bonus (up to +2 points)
  const ratingBonus = (doctor.rating - 4.5) * 4;
  baseScore += ratingBonus;

  // Clamp score cleanly between 65 and 99
  const finalScore = Math.min(99, Math.max(65, Math.round(baseScore)));

  let matchLevel: 'Exceptional' | 'High' | 'Strong' | 'Moderate' = 'Strong';
  if (finalScore >= 95) matchLevel = 'Exceptional';
  else if (finalScore >= 90) matchLevel = 'High';
  else if (finalScore >= 80) matchLevel = 'Strong';
  else matchLevel = 'Moderate';

  let matchReason = '';
  if (selectedSymptoms.length > 0 && matchedSymptoms.length > 0) {
    matchReason = `Specializes in ${matchedSymptoms.length} of ${selectedSymptoms.length} selected symptoms`;
  } else if (isPartMatch) {
    matchReason = `Direct specialist for ${selectedPart || 'region'}`;
  } else {
    matchReason = `Secondary consulting provider`;
  }

  return {
    score: finalScore,
    matchedSymptoms,
    matchLevel,
    matchReason,
  };
}
