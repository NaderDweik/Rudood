/**
 * Seed orders — flattened, full shape for the Orders workspace.
 * Linked to inbox conversations via conversationId.
 */

const now = Date.now()
const min = (n) => new Date(now - n * 60_000).toISOString()
const hours = (n) => min(n * 60)

function item(name, size, qty, price) {
  return { name, size, qty, price }
}

function codTimeline(createdAt, { asked, awaiting, confirmed, shipped, delivered } = {}) {
  const t = [{ step: 'created', at: createdAt }]
  if (asked) {
    t.push({
      step: 'cod_asked',
      at: asked,
      meta: { message: 'تأكيد الطلب؟' },
    })
  }
  if (awaiting) t.push({ step: 'cod_awaiting', at: awaiting })
  if (confirmed) t.push({ step: 'cod_confirmed', at: confirmed })
  if (shipped) t.push({ step: 'shipped', at: shipped })
  if (delivered) t.push({ step: 'delivered', at: delivered })
  return t
}

function simpleTimeline(createdAt, { shipped, delivered } = {}) {
  const t = [{ step: 'created', at: createdAt }]
  if (shipped) t.push({ step: 'shipped', at: shipped })
  if (delivered) t.push({ step: 'delivered', at: delivered })
  return t
}

const rawOrders = [
  {
    id: 'ord-1042',
    customer: { id: 'cust-1', name: 'سارة أحمد', phone: '079 123 4567', city: 'عمان' },
    conversationId: 'conv-1',
    channel: 'instagram',
    items: [item('بنطلون واسع', 'L', 1, 42)],
    subtotal: 42,
    deliveryFee: 3,
    total: 45,
    status: 'pending',
    paymentMethod: 'cod',
    deliveryAddress: 'عمان — الجبيهة، شارع الملكة رانيا',
    codConfirmed: false,
    createdAt: hours(2),
    notes: 'طلب من DM — بانتظار تأكيد العميلة',
    _tl: { asked: hours(1.7), awaiting: hours(1.5) },
  },
  {
    id: 'ord-1038',
    customer: { id: 'cust-2', name: 'أحمد خالد', phone: '078 987 6543', city: 'الزرقاء' },
    conversationId: 'conv-2',
    channel: 'whatsapp',
    items: [item('طقم رياضي', 'L', 1, 55)],
    subtotal: 55,
    deliveryFee: 4,
    total: 59,
    status: 'shipped',
    paymentMethod: 'cod',
    deliveryAddress: 'الزرقاء — الضليل، قرب المستشفى',
    codConfirmed: true,
    createdAt: hours(28),
    notes: '',
    _tl: {
      asked: hours(27),
      awaiting: hours(26.5),
      confirmed: hours(26),
      shipped: hours(6),
    },
  },
  {
    id: 'ord-1035',
    customer: { id: 'cust-2', name: 'أحمد خالد', phone: '078 987 6543', city: 'الزرقاء' },
    conversationId: 'conv-2',
    channel: 'whatsapp',
    items: [item('حذاء رياضي', '42', 1, 38)],
    subtotal: 38,
    deliveryFee: 4,
    total: 42,
    status: 'delivered',
    paymentMethod: 'cod',
    deliveryAddress: 'الزرقاء — الضليل',
    codConfirmed: true,
    createdAt: hours(24 * 20),
    notes: 'عميل متكرر',
    _tl: {
      asked: hours(24 * 20 - 0.5),
      awaiting: hours(24 * 20 - 0.3),
      confirmed: hours(24 * 19),
      shipped: hours(24 * 18),
      delivered: hours(24 * 17),
    },
  },
  {
    id: 'ord-1040',
    customer: { id: 'cust-3', name: 'لين محمود', phone: '077 555 1212', city: 'إربد' },
    conversationId: 'conv-3',
    channel: 'instagram',
    items: [item('كسترة صيفية', 'S', 1, 28)],
    subtotal: 28,
    deliveryFee: 5,
    total: 33,
    status: 'cod_confirmed',
    paymentMethod: 'cliq',
    deliveryAddress: 'إربد — الحي الشرقي',
    codConfirmed: false,
    createdAt: hours(5),
    notes: 'دفع كليك — بانتظار التأكيد من البنك',
    _tl: { shipped: null },
  },
  {
    id: 'ord-1041',
    customer: { id: 'cust-4', name: 'Omar H.', phone: '079 000 8899', city: 'عمان' },
    conversationId: 'conv-4',
    channel: 'whatsapp',
    items: [item('تيشيرت أساسي', 'M', 2, 18)],
    subtotal: 36,
    deliveryFee: 3,
    total: 39,
    status: 'pending',
    paymentMethod: 'cod',
    deliveryAddress: 'عمان — عبدون',
    codConfirmed: false,
    createdAt: hours(1),
    notes: '',
    _tl: { asked: hours(0.7), awaiting: hours(0.5) },
  },
  {
    id: 'ord-1029',
    customer: { id: 'cust-5', name: 'ميرا يوسف', phone: '078 222 3344', city: 'عمان' },
    conversationId: 'conv-5',
    channel: 'instagram',
    items: [item('تنورة', 'L', 1, 32)],
    subtotal: 32,
    deliveryFee: 3,
    total: 35,
    status: 'issue',
    paymentMethod: 'cod',
    deliveryAddress: 'عمان — خلدا',
    codConfirmed: true,
    createdAt: hours(24 * 3),
    notes: 'وصل مقاس غلط — شكوى مفتوحة',
    _tl: {
      asked: hours(24 * 3 - 0.5),
      awaiting: hours(24 * 3 - 0.3),
      confirmed: hours(24 * 2.8),
      shipped: hours(24 * 2.5),
    },
  },
  {
    id: 'ord-1020',
    customer: { id: 'cust-5', name: 'ميرا يوسف', phone: '078 222 3344', city: 'عمان' },
    conversationId: 'conv-5',
    channel: 'instagram',
    items: [item('فستان صيفي', 'L', 1, 48)],
    subtotal: 48,
    deliveryFee: 3,
    total: 51,
    status: 'delivered',
    paymentMethod: 'cod',
    deliveryAddress: 'عمان — خلدا',
    codConfirmed: true,
    createdAt: hours(24 * 30),
    notes: 'VIP',
    _tl: {
      asked: hours(24 * 30 - 1),
      awaiting: hours(24 * 30 - 0.8),
      confirmed: hours(24 * 29),
      shipped: hours(24 * 28),
      delivered: hours(24 * 27),
    },
  },
  {
    id: 'ord-1031',
    customer: { id: 'cust-6', name: 'نور الدين', phone: '079 444 7788', city: 'السلط' },
    conversationId: null,
    channel: 'whatsapp',
    items: [item('جاكيت شتوي', 'XL', 1, 65), item('وشاح', null, 1, 15)],
    subtotal: 80,
    deliveryFee: 5,
    total: 85,
    status: 'cod_confirmed',
    paymentMethod: 'cod',
    deliveryAddress: 'السلط — وسط البلد',
    codConfirmed: true,
    createdAt: hours(12),
    notes: '',
    _tl: {
      asked: hours(11.5),
      awaiting: hours(11.2),
      confirmed: hours(10),
    },
  },
  {
    id: 'ord-1025',
    customer: { id: 'cust-7', name: 'رنا صالح', phone: '077 333 9900', city: 'عمان' },
    conversationId: null,
    channel: 'instagram',
    items: [item('حقيبة يد', null, 1, 55)],
    subtotal: 55,
    deliveryFee: 3,
    total: 58,
    status: 'shipped',
    paymentMethod: 'transfer',
    deliveryAddress: 'عمان — الشميساني',
    codConfirmed: false,
    createdAt: hours(36),
    notes: 'تحويل بنكي مؤكد',
    _tl: { shipped: hours(8) },
  },
  {
    id: 'ord-1018',
    customer: { id: 'cust-8', name: 'ياسمين عودة', phone: '078 111 2233', city: 'مادبا' },
    conversationId: null,
    channel: 'whatsapp',
    items: [item('بلوزة حرير', 'M', 1, 35)],
    subtotal: 35,
    deliveryFee: 5,
    total: 40,
    status: 'cancelled',
    paymentMethod: 'cod',
    deliveryAddress: 'مادبا — المدينة',
    codConfirmed: false,
    createdAt: hours(24 * 5),
    notes: 'العميلة ألغت قبل الشحن',
    _tl: { asked: hours(24 * 5 - 0.5), awaiting: hours(24 * 5 - 0.3) },
  },
  {
    id: 'ord-1033',
    customer: { id: 'cust-9', name: 'كريم أبو علي', phone: '079 666 5544', city: 'عمان' },
    conversationId: null,
    channel: 'instagram',
    items: [item('بنطلون جينز', '32', 1, 48), item('حزام', null, 1, 12)],
    subtotal: 60,
    deliveryFee: 3,
    total: 63,
    status: 'delivered',
    paymentMethod: 'cod',
    deliveryAddress: 'عمان — تلاع العلي',
    codConfirmed: true,
    createdAt: hours(24 * 7),
    notes: '',
    _tl: {
      asked: hours(24 * 7 - 0.5),
      awaiting: hours(24 * 7 - 0.3),
      confirmed: hours(24 * 6.5),
      shipped: hours(24 * 6),
      delivered: hours(24 * 5),
    },
  },
  {
    id: 'ord-1036',
    customer: { id: 'cust-10', name: 'هبة الشرايري', phone: '077 888 1122', city: 'إربد' },
    conversationId: null,
    channel: 'whatsapp',
    items: [item('عباية', 'M', 1, 75)],
    subtotal: 75,
    deliveryFee: 5,
    total: 80,
    status: 'pending',
    paymentMethod: 'cod',
    deliveryAddress: 'إربد — الحي الجنوبي',
    codConfirmed: false,
    createdAt: hours(8),
    notes: 'طلب هاتفي',
    _tl: {},
  },
]

export const seedOrders = rawOrders.map(({ _tl, ...order }) => {
  const tl = order.paymentMethod === 'cod'
    ? codTimeline(order.createdAt, _tl ?? {})
    : simpleTimeline(order.createdAt, _tl ?? {})

  if (order.status === 'cancelled') {
    tl.push({ step: 'cancelled', at: hours(24 * 4.9) })
  }

  return { ...order, timeline: tl }
})
