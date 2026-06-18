import { Department, Doctor } from '../types';

export const DEPARTMENTS: Department[] = [
  {
    id: 'cardiology',
    name: 'Cardiology',
    description: 'Advanced diagnosis and treatment for all heart and cardiovascular conditions, featuring modern angioplasty and cardiac scans.',
    iconName: 'Heart',
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'pediatrics',
    name: 'Pediatrics',
    description: 'Comprehensive, compassionate medical care tailored for infants, children, and young adolescents in an environment that feels like home.',
    iconName: 'Baby',
    image: 'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'orthopedics',
    name: 'Orthopedics',
    description: 'Expert care for bones, joints, ligaments, tendons, and muscles, including minimally invasive joint replacements and rehabilitative medicine.',
    iconName: 'Activity',
    image: 'https://images.unsplash.com/photo-1579684389781-75d7792e85a5?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'neurology',
    name: 'Neurology',
    description: 'Specialized clinical assessment, nerve conduction tests, and long-term care plans for brain, spinal cord, and sensory disorders.',
    iconName: 'Brain',
    image: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'dermatology',
    name: 'Dermatology',
    description: 'Pristine diagnostic care for skin, hair, and nail conditions, offering medical screenings, acne remedies, and corrective procedures.',
    iconName: 'Sparkles',
    image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80'
  }
];

export const INITIAL_DOCTORS: Doctor[] = [
  {
    id: 'doc-1',
    name: 'Dr. Evelyn Sinclair',
    specialty: 'Senior Cardiologist',
    departmentId: 'cardiology',
    email: 'evelyn.sinclair@greencare.org',
    phone: '+1 (555) 381-9201',
    availability: ['Monday', 'Tuesday', 'Thursday'],
    hours: '09:00 AM - 03:00 PM',
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&h=400&q=80',
    bio: 'With over 14 years of clinical experience, Dr. Sinclair specializes in interventional cardiology, heart failure management, and preventive cardiovascular care.',
    rating: 4.9,
    status: 'active'
  },
  {
    id: 'doc-2',
    name: 'Dr. Marcus Vance',
    specialty: 'Pediatric Specialist',
    departmentId: 'pediatrics',
    email: 'marcus.vance@greencare.org',
    phone: '+1 (555) 720-3391',
    availability: ['Monday', 'Wednesday', 'Friday'],
    hours: '10:00 AM - 04:00 PM',
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&h=400&q=80',
    bio: 'Dr. Vance focuses on child wellness, asthma therapies, developmental psychology, and nurturing pediatric vaccination schedules.',
    rating: 4.8,
    status: 'active'
  },
  {
    id: 'doc-3',
    name: 'Dr. Sarah Jenkins',
    specialty: 'Orthopedic Surgeon',
    departmentId: 'orthopedics',
    email: 'sarah.jenkins@greencare.org',
    phone: '+1 (555) 441-2092',
    availability: ['Wednesday', 'Thursday', 'Friday'],
    hours: '08:30 AM - 04:30 PM',
    image: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&w=400&h=400&q=80',
    bio: 'Specializing in sports arthroscopy, complex fractures, joint replacements, and restorative hand surgeries.',
    rating: 4.7,
    status: 'active'
  },
  {
    id: 'doc-4',
    name: 'Dr. Alistair Sterling',
    specialty: 'Consultant Neurologist',
    departmentId: 'neurology',
    email: 'alistair.sterling@greencare.org',
    phone: '+1 (555) 912-3211',
    availability: ['Tuesday', 'Wednesday'],
    hours: '01:00 PM - 06:00 PM',
    image: 'https://images.unsplash.com/photo-1622902047395-309e32678469?auto=format&fit=crop&w=400&h=400&q=80',
    bio: 'Extensively trained in electroencephalography (EEG) mapping, memory disorders, migraine therapy, and neurodegenerative conditions.',
    rating: 4.9,
    status: 'active'
  },
  {
    id: 'doc-5',
    name: 'Dr. Clara Thorne',
    specialty: 'Clinical Dermatologist',
    departmentId: 'dermatology',
    email: 'clara.thorne@greencare.org',
    phone: '+1 (555) 811-3094',
    availability: ['Monday', 'Thursday', 'Friday'],
    hours: '09:00 AM - 01:00 PM',
    image: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=400&h=400&q=80',
    bio: 'Dr. Thorne represents our lead skin-cancer screener, utilizing advanced dermoscopy alongside cosmetic restorative treatments.',
    rating: 4.6,
    status: 'active'
  }
];
