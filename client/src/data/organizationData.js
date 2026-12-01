export const ORGANIZATION = {
  name: 'New Tech Solutions India Limited',
  shortName: 'New Tech Healthcare',
  tagline: 'Bridging Urban & Rural Healthcare Through Digital Innovation',
  phone: '+91-8770493017',
  email: 'newtechsolutioncg@gmail.com',
  address: 'Narayan Mandir Ke Samne, RK Complex First Floor, Main Road Dantewada, Chhattisgarh – 494449',
  hours: '09:00 AM – 09:00 PM',
  website: 'https://newtechssolutions.com/',
  mission:
    'To bridge the gap between patients and medical experts through innovative digital health platforms, reliable diagnostics, and community-centric programs—breaking down barriers of distance and affordability.',
  vision:
    'To build a fully connected digital healthcare network and redefine how healthcare is delivered, ensuring quality medical services, preventive care, and health technologies reach every citizen regardless of geography.',
};

export const CORE_SERVICES = [
  {
    slug: 'online-consultation',
    title: 'Online Doctor Consultation',
    shortDesc: 'Connect with qualified doctors via video, audio, or chat with digital e-prescriptions.',
    path: '/services/online-consultation',
    category: 'Telemedicine',
    highlights: ['Video & Audio Teleconsultation', '24/7 Emergency Guidance', 'Digital E-Prescriptions'],
  },
  {
    slug: 'diagnostic-lab',
    title: 'Diagnostic Lab Services',
    shortDesc: 'Accurate, reliable laboratory testing including thyroid, diabetes, liver, kidney, and CBC panels.',
    path: '/services/diagnostic-lab',
    category: 'Diagnostics',
    highlights: ['Sample Collection Support', 'Digital Report Access', 'Preventive Health Panels'],
  },
  {
    slug: 'equipment-sales',
    title: 'Medical Equipment Sales',
    shortDesc: 'Hospital and home-care equipment including oxygen concentrators, monitors, and mobility aids.',
    path: '/services/equipment-sales',
    category: 'Equipment Sales',
    highlights: ['Respiratory & Monitoring Devices', 'Mobility & Home Hospital Beds', 'Quality-Verified Supply'],
  },
  {
    slug: 'equipment-rental',
    title: 'Medical Equipment Rental',
    shortDesc: 'Flexible daily, weekly, and monthly rentals for respiratory support, beds, and patient monitors.',
    path: '/services/equipment-rental',
    category: 'Equipment Rental',
    highlights: ['Daily / Weekly / Monthly Plans', 'Maintained & Sanitized Units', 'Doorstep Delivery & Pickup'],
  },
  {
    slug: 'home-care',
    title: 'Home Care Services',
    shortDesc: 'Compassionate home nursing, elder care, and post-hospitalization recovery support at your doorstep.',
    path: '/services/home-care',
    category: 'Home Care',
    highlights: ['Trained Home Nursing Staff', 'Post-Operative Support', 'Scheduled Doorstep Visits'],
  },
  {
    slug: 'corporate-packages',
    title: 'Corporate & Village Health Packages',
    shortDesc: 'Employee wellness programs for organizations and accessible preventive camps for rural communities.',
    path: '/services/corporate-packages',
    category: 'Health Packages',
    highlights: ['Annual Corporate Checkups', 'Rural Community Health Camps', 'Maternal & Child Screenings'],
  },
  {
    slug: 'pharmacy',
    title: 'Pharmacy Services',
    shortDesc: 'Authentic medicines with pharmacist verification for prescription drugs and chronic care refills.',
    path: '/services/pharmacy',
    category: 'Pharmacy',
    highlights: ['Prescription Verification', 'Chronic Care Support', 'Order Tracking & Delivery'],
  },
];

// Listed professionals from https://newtechssolutions.com/
// Availability slots and fees shown in the app are marked as demo until verified by organization admin.
export const FEATURED_TEAM_FROM_SITE = [
  {
    name: 'Dr. Ritu Dhoudiyal Kaushik',
    qualifications: 'MBBS, MD (Dermatology)',
    specialization: 'Dermatology',
    source: 'Official Website Listing',
  },
  {
    name: 'Dr. Aditya Kaushik',
    qualifications: 'MBBS, DNB (Gold Medalist)',
    specialization: 'Orthopedics',
    source: 'Official Website Listing',
  },
  {
    name: 'Mrs. Mulan Devi Sahu',
    qualifications: 'Health Consultant',
    specialization: 'Community & Preventive Health',
    source: 'Official Website Listing',
  },
];

export const WHY_CHOOSE_US = [
  {
    title: 'Qualified Medical Team',
    description: 'Consult experienced specialists and health consultants dedicated to patient-first clinical guidance.',
  },
  {
    title: 'Accurate Diagnostics',
    description: 'Reliable testing workflows with structured preparation instructions and protected digital lab reports.',
  },
  {
    title: 'Integrated Care Ecosystem',
    description: 'Consultations, diagnostics, pharmacy, equipment rentals, and home care unified in one platform.',
  },
  {
    title: 'Urban & Rural Accessibility',
    description: 'Built to serve families in Dantewada, Chhattisgarh and across India with transparent, accessible care.',
  },
];

export const HEALTH_ARTICLES = [
  {
    slug: 'preventive-health-checkups-urban-rural-india',
    title: 'Why Preventive Health Checkups Matter for Every Family',
    category: 'Preventive Care',
    readTime: '4 min read',
    publishedAt: '2026-10-12',
    excerpt:
      'Regular screenings for blood sugar, thyroid, blood pressure, and lipid profiles help detect chronic conditions early.',
    content: [
      'Routine preventive health checkups enable early identification of hypertension, diabetes, thyroid disorders, and cardiac risk factors before symptoms escalate.',
      'New Tech Solutions India Limited organizes structured diagnostic panels and community health screenings so families in both urban centers and rural villages can access timely testing.',
      'Always consult a qualified physician to interpret your diagnostic report in the context of your medical history.',
    ],
  },
  {
    slug: 'telemedicine-bridging-healthcare-gaps',
    title: 'How Telemedicine Connects Rural Communities with Specialists',
    category: 'Digital Health',
    readTime: '5 min read',
    publishedAt: '2026-10-28',
    excerpt:
      'Online video and audio consultations reduce travel burden while delivering timely medical guidance and e-prescriptions.',
    content: [
      'For many families outside major metro areas, consulting a specialist traditionally required long travel and time away from work.',
      'Through secure online consultations, patients can discuss symptoms, share previous medical records safely, and receive structured digital prescriptions from home.',
    ],
  },
  {
    slug: 'home-medical-equipment-care-guide',
    title: 'Choosing Between Buying and Renting Home Medical Equipment',
    category: 'Home Care',
    readTime: '4 min read',
    publishedAt: '2026-11-10',
    excerpt:
      'Understand when short-term rental plans make sense for recovery versus purchasing devices for ongoing home monitoring.',
    content: [
      'Post-surgical recovery or temporary respiratory support often calls for weekly or monthly rentals such as hospital beds, wheelchairs, or oxygen concentrators.',
      'For long-term daily tracking, owning calibrated patient monitors, glucometers, or nebulizers ensures consistent home care readiness.',
    ],
  },
];

export const SAMPLE_TESTIMONIALS = [
  {
    id: 'demo-t1',
    name: 'Community Health Camp Participant (Sample)',
    location: 'Dantewada Region',
    quote:
      'Having diagnostic screenings and online specialist guidance accessible locally saves families hours of travel.',
    isDemoData: true,
  },
  {
    id: 'demo-t2',
    name: 'Corporate Wellness Coordinator (Sample)',
    location: 'Chhattisgarh',
    quote:
      'Structured annual checkups and wellness sessions helped our workforce stay proactive about preventive care.',
    isDemoData: true,
  },
  {
    id: 'demo-t3',
    name: 'Home Care Family Member (Sample)',
    location: 'Dantewada',
    quote:
      'Coordinating home nursing support alongside equipment rental made post-discharge recovery much smoother.',
    isDemoData: true,
  },
];

