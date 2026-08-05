import { quickReplies } from './quickReplies.js'

export const seedSettings = {
  general: {
    shopName: 'بوتيكي',
    niche: 'fashion',
    timezone: 'Asia/Amman',
    defaultLanguage: 'ar',
  },
  channels: {
    whatsapp: {
      connected: true,
      phone: '+966 50 123 4567',
      health: 'healthy',
    },
    instagram: {
      connected: true,
      username: '@rudood_boutique',
      health: 'healthy',
    },
    website: {
      connected: false,
    },
    commentToDm: true,
  },
  delivery: {
    zones: [
      {
        id: 'dz-1',
        name: 'محلي (الرياض)',
        scope: 'الرياض، الدرعية، الخرج',
        fee: 25,
        tone: 'mint',
      },
      {
        id: 'dz-2',
        name: 'إقليمي (السعودية)',
        scope: 'جميع مناطق المملكة الأخرى',
        fee: 45,
        tone: 'mint',
      },
      {
        id: 'dz-3',
        name: 'دولي (دول الخليج)',
        scope: 'الإمارات، الكويت، البحرين، عمان، قطر',
        fee: 120,
        tone: 'pink',
      },
    ],
    freeShipping: {
      enabled: true,
      threshold: 500,
    },
  },
  products: [
    { id: 'prod-1', name: 'بنطلون واسع', price: 42, sizes: 'S, M, L, XL', inStock: true },
    { id: 'prod-2', name: 'كسترة صيفية', price: 28, sizes: 'S, M, L', inStock: true },
    { id: 'prod-3', name: 'طقم رياضي', price: 55, sizes: 'M, L, XL', inStock: true },
    { id: 'prod-4', name: 'تيشيرت أساسي', price: 18, sizes: 'S, M, L', inStock: true },
    { id: 'prod-5', name: 'عباية', price: 75, sizes: 'S, M, L', inStock: false },
  ],
  personality: {
    tone: 'friendly',
    dialect: 'jordanian',
    emojiLevel: 'medium',
    greetingStyle: 'warm',
    trainingModeDefault: true,
    neverSay: 'ما بنعمل خصومات، ما بننافس أسعار تانية',
    mentionLowStock: true,
    mentionDiscounts: true,
  },
  payments: {
    cod: { enabled: true, instructions: 'الدفع كاش عند الاستلام — بالضبط قد ما يكون المبلغ' },
    cliq: { enabled: true, alias: 'BOUTIQUE.JO' },
    transfer: {
      enabled: true,
      bankDetails: 'البنك العربي — BOUTIQUE JO — IBAN JO00XXXX',
    },
  },
  automation: {
    aiEnabled: true,
    followUpEnabled: true,
    followUpDelayHours: 24,
    dndEnabled: true,
    dndStart: '23:00',
    dndEnd: '08:00',
    autoDecrementOnShip: true,
  },
  quickReplies: [...quickReplies],
}
