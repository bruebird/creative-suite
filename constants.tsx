
import React from 'react';
import { Post, Client } from './types';

export const BRAND_NAME = "Bruebird";
export const BRAND_NAVY = "#04345c"; 
export const BRAND_SKY = "#7db6d5"; 
export const BRAND_ACCENT = "#38bdf8"; 

export const BRAND_LOGO_URL = "https://images.unsplash.com/photo-1614850523296-d8c1af93d400?w=500&h=150&fit=crop&q=80&txt=BRUEBIRD&txt-size=60&txt-pad=30&txt-align=middle,center&bg=04345c&txt-clr=fff"; 

// THE "APPROVED BY ME" LIST
// Add specific emails or entire domains here to control access
export const AUTHORIZED_USERS = [
  'admin@bruebird.studio',
  'client@partner.com',
  'annelise@contentco.co'
];

export const ALLOWED_DOMAINS = [
  'bruebird.studio',
  'bruebird.com',
  'contentco.co',
  'gmail.com'
];

export const STATUS_CONFIG = {
  IDEA: { label: 'In Ideation', color: 'bg-slate-100 text-slate-500 border-slate-200', icon: <i className="fa-regular fa-lightbulb"></i> },
  STARTED: { label: 'Drafting', color: 'bg-blue-50 text-blue-600 border-blue-100', icon: <i className="fa-solid fa-pen-nib"></i> },
  PENDING: { label: 'Awaiting Review', color: 'bg-amber-50 text-amber-700 border-amber-100', icon: <i className="fa-solid fa-clock"></i> },
  APPROVED: { label: 'Approved', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: <i className="fa-solid fa-circle-check"></i> },
  PUBLISHED: { label: 'Live on Social', color: 'bg-indigo-50 text-indigo-700 border-indigo-100', icon: <i className="fa-solid fa-globe"></i> },
  REVISIT: { label: 'Needs Changes', color: 'bg-rose-50 text-rose-700 border-rose-100', icon: <i className="fa-solid fa-rotate-left"></i> },
};

export const MOCK_CLIENTS: Client[] = [
  {
    id: 'c1',
    name: 'Bruebird Studio',
    brandColor: '#04345c',
    logo: 'https://images.unsplash.com/photo-1513002749550-c59d786b8e6c?w=100&h=100&fit=crop',
    fbActive: true,
    igActive: true,
    liActive: true,
    contracts: [],
    projects: []
  }
];

const today = new Date();
const nextWeek = new Date(today);
nextWeek.setDate(today.getDate() + 7);

export const INITIAL_POSTS: Post[] = [
  {
    id: 'p1',
    title: 'Autumn Campaign Launch',
    caption: 'Big things are coming this season. Stay tuned for our latest reveal!',
    hashtags: ['#autumn', '#creative', '#launch'],
    status: 'PENDING',
    postType: 'PHOTO',
    clientId: 'c1',
    platforms: ['instagram', 'facebook'],
    imageUrls: ['https://images.unsplash.com/photo-1513002749550-c59d786b8e6c?w=800&q=80'],
    coverImageUrl: 'https://images.unsplash.com/photo-1513002749550-c59d786b8e6c?w=800&q=80',
    scheduledDate: nextWeek.toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
    comments: [
      { id: 'cm1', userName: 'Bruebird Admin', text: 'Does this caption fit the brand voice?', timestamp: new Date().toISOString() }
    ],
    analytics: { likes: 0, shares: 0, comments: 0, reach: 0 }
  }
];
