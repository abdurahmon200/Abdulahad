
import React from 'react';

export const TRANSLATIONS = {
  uz: {
    home: 'Asosiy',
    latest: 'Soʻnggi yangilanishlar',
    popular: 'Ommabop',
    vipOnly: 'Faqat VIP',
    continueReading: 'Oʻqishni davom ettirish',
    searchPlaceholder: 'Manhva qidirish...',
    login: 'Kirish',
    register: 'Roʻyxatdan oʻtish',
    profile: 'Profil',
    adminPanel: 'Admin Panel',
    free: 'Bepul',
    paid: 'Pullik',
    vip: 'VIP',
    genres: 'Janrlar',
    status: 'Holati',
    chapters: 'Boblar',
    readNow: 'Hozir oʻqish',
    accessDenied: 'Ruxsat yoʻq',
    vipRequired: 'Ushbu manhvani oʻqish uchun VIP obuna kerak.',
    logout: 'Chiqish',
    dashboard: 'Boshqaruv paneli',
    users: 'Foydalanuvchilar',
    manhwaManagement: 'Manhva boshqaruvi',
    analytics: 'Analitika',
    totalUsers: 'Jami foydalanuvchilar',
    vipUsers: 'VIP foydalanuvchilar',
    totalManhwa: 'Jami Manhvalar',
    addChapter: 'Bob qoʻshish',
    uploadPdf: 'PDF yuklash',
    converting: 'Konvertatsiya qilinmoqda...',
    processComplete: 'Tayyor!',
    userId: 'Foydalanuvchi ID',
    myHistory: 'Oʻqish tarixi',
    noHistory: 'Hali hech narsa oʻqimadingiz',
    continue: 'Davom ettirish',
    makeVip: 'VIP-ga oʻtkazish',
    removeVip: 'VIP-dan olish',
    searchUser: 'Foydalanuvchi ID orqali qidirish...',
  },
  en: {
    home: 'Home',
    latest: 'Latest Updates',
    popular: 'Popular',
    vipOnly: 'VIP Only',
    continueReading: 'Continue Reading',
    searchPlaceholder: 'Search Manhwa...',
    login: 'Login',
    register: 'Register',
    profile: 'Profile',
    adminPanel: 'Admin Panel',
    free: 'Free',
    paid: 'Paid',
    vip: 'VIP',
    genres: 'Genres',
    status: 'Status',
    chapters: 'Chapters',
    readNow: 'Read Now',
    accessDenied: 'Access Denied',
    vipRequired: 'A VIP subscription is required to read this manhwa.',
    logout: 'Logout',
    dashboard: 'Dashboard',
    users: 'Users',
    manhwaManagement: 'Manhwa Management',
    analytics: 'Analytics',
    totalUsers: 'Total Users',
    vipUsers: 'VIP Users',
    totalManhwa: 'Total Manhwa',
    addChapter: 'Add Chapter',
    uploadPdf: 'Upload PDF',
    converting: 'Converting...',
    processComplete: 'Complete!',
    userId: 'User ID',
    myHistory: 'Reading History',
    noHistory: 'No reading history yet',
    continue: 'Continue',
    makeVip: 'Make VIP',
    removeVip: 'Remove VIP',
    searchUser: 'Search by User ID...',
  }
};

export const GENRES = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mystery', 'Psychological', 'Romance', 'Sci-fi', 'Slice of Life', 'Supernatural', 'Thriller'
];

export const INITIAL_MANHWA: any[] = [
  {
    id: '1',
    title: 'Solo Leveling',
    description: 'Dunyodagi eng kuchsiz ovchi endi tizim orqali oʻz kuchini oshira oladi.',
    genre: ['Action', 'Fantasy', 'Adventure'],
    coverImage: 'https://picsum.photos/seed/solo/400/600',
    rating: 4.9,
    status: 'Completed',
    access: 'Free',
    viewCount: 1500000,
    chapters: [
      { id: 'c1', number: 1, title: 'Boshlanish', pages: ['https://picsum.photos/seed/page1/800/1200', 'https://picsum.photos/seed/page2/800/1200'], uploadDate: '2023-01-01' },
      { id: 'c2', number: 2, title: 'Ikkinchi bob', pages: ['https://picsum.photos/seed/page3/800/1200', 'https://picsum.photos/seed/page4/800/1200'], uploadDate: '2023-01-02' }
    ]
  },
  {
    id: '2',
    title: 'Tower of God',
    description: 'Minoraning choʻqqisiga chiqqan kishi hamma narsaga ega boʻladi.',
    genre: ['Adventure', 'Fantasy', 'Mystery'],
    coverImage: 'https://picsum.photos/seed/tog/400/600',
    rating: 4.7,
    status: 'Ongoing',
    access: 'VIP',
    viewCount: 890000,
    chapters: [
      { id: 'c1', number: 1, title: 'Bam va Rachel', pages: ['https://picsum.photos/seed/page5/800/1200'], uploadDate: '2023-05-10' }
    ]
  }
];
