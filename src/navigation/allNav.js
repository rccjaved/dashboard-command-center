// src/navigation/allNav.js
import {
  AiOutlineDashboard,
  AiOutlineCalendar,
  AiOutlineClockCircle,
  AiOutlineBell,
} from 'react-icons/ai';
import { FaHospitalAlt, FaUserMd, FaMapMarkedAlt, FaTicketAlt } from 'react-icons/fa';
import { MdPeople, MdLocalHospital } from 'react-icons/md';
import { RiAdminLine } from 'react-icons/ri';

export const allNav = [
  {
    id: 1,
    title: 'Dashboard',
    icon: <AiOutlineDashboard />,
    role: 'admin',
    group: 'Overview',
    path: '/admin/dashboard',
  },

  {
    id: 2,
    title: 'Alerts & Notifications',
    icon: <AiOutlineBell />,
    role: 'admin',
    group: 'Section-1',
    path: '/admin/dashboard/alerts',
    badge: 12,
  },

  {
    id: 3,
    title: 'Case Rejection',
    icon: <FaHospitalAlt />,
    role: 'admin',
    group: 'Section-2',
    path: '/admin/dashboard/cases-rejection',
  },

  {
    id: 4,
    title: 'Current Requests',
    icon: <AiOutlineCalendar />,
    role: 'admin',
    group: 'Section-3',
    path: '/admin/dashboard/current-requests',
  },

  {
    id: 5,
    title: 'Cases',
    icon: <FaHospitalAlt />,
    role: 'admin',
    group: 'Section-4',
    path: '/admin/dashboard/cases',
  },

  // (optional) Regional Offices was commented in your original file.
  // Uncomment and move to Section-5 if you need it:
  // {
  //   id: 6,
  //   title: 'Regional Offices',
  //   icon: <FaMapMarkedAlt />,
  //   role: 'admin',
  //   group: 'Section-5',
  //   path: '/admin/dashboard/regional-offices',
  // },

  {
    id: 6,
    title: 'Medical Workforce',
    icon: <MdPeople />,
    role: 'admin',
    group: 'Section-6',
    path: '/admin/dashboard/medical-workforce',
  },

  {
    id: 7,
    title: 'Medical Care Unit',
    icon: <MdLocalHospital />,
    role: 'admin',
    group: 'Section-7',
    path: '/admin/dashboard/medical-care-unit',
  },

  {
    id: 8,
    title: 'Pending Requests',
    icon: <AiOutlineBell />,
    role: 'admin',
    group: 'Section-8',
    path: '/admin/dashboard/pending-requests',
    badge: 8,
  },

  // Administration (kept commented as in your original)
  // {
  //   id: 9,
  //   title: 'Roles',
  //   icon: <RiAdminLine />,
  //   role: 'admin',
  //   group: 'Administration',
  //   path: '/admin/dashboard/roles',
  // },
  // {
  //   id: 10,
  //   title: 'System Settings',
  //   icon: <RiAdminLine />,
  //   role: 'admin',
  //   group: 'Administration',
  //   path: '/admin/dashboard/settings',
  // },
];
