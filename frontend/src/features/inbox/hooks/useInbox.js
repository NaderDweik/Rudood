import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  fetchConversations,
  markConversationRead,
  sendMerchantMessage,
  approveAiDraft,
  rejectAiDraft,
  updateCustomerNotes,
  updateConversationTags,
} from '../../../mocks/inboxMockApi.js'
import { startInboxLiveSimulator } from '../../../mocks/simulateLive.js'
import { CHANNEL_FILTERS, INBOX_FILTERS } from '../constants.js'

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== 'false'

function upsertConversation(list, updated) {
  const idx = list.findIndex((c) => c.id === updated.id)
  if (idx === -1) return [updated, ...list]
  const next = [...list]
  next[idx] = updated
  return next.sort((a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt))
}

function filterConversations(conversations, { statusFilter, channelFilter, search }) {
  const q = search.trim().toLowerCase()
  return conversations.filter((conv) => {
    if (statusFilter === INBOX_FILTERS.NEEDS_YOU && conv.status !== 'needs_you') return false
    if (statusFilter === INBOX_FILTERS.AI_HANDLING && conv.status !== 'ai_handling') return false
    if (statusFilter === INBOX_FILTERS.UNREAD && conv.unreadCount === 0) return false
    if (
      statusFilter === INBOX_FILTERS.IMPORTANT &&
      !(conv.tags ?? []).includes('vip')
    ) {
      return false
    }

    if (channelFilter === CHANNEL_FILTERS.INSTAGRAM && conv.channel !== 'instagram') return false
    if (channelFilter === CHANNEL_FILTERS.WHATSAPP && conv.channel !== 'whatsapp') return false

    if (!q) return true
    const haystack = [
      conv.customer.name,
      conv.customer.phone,
      conv.lastMessagePreview,
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(q)
  })
}

export function useInbox() {
  const location = useLocation()
  const deepLinkHandled = useRef(null)
  const [conversations, setConversations] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [statusFilter, setStatusFilter] = useState(INBOX_FILTERS.ALL)
  const [channelFilter, setChannelFilter] = useState(CHANNEL_FILTERS.ALL)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [sending, setSending] = useState(false)
  const [draftBusy, setDraftBusy] = useState(false)
  const [savingNotes, setSavingNotes] = useState(false)

  const load = useCallback(async (signal) => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchConversations({ signal })
      setConversations(data)
      setSelectedId((prev) => prev ?? data[0]?.id ?? null)
    } catch (e) {
      if (e.name !== 'AbortError') setError(e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!USE_MOCKS) return
    const controller = new AbortController()
    load(controller.signal)
    return () => controller.abort()
  }, [load])

  useEffect(() => {
    const convId = location.state?.conversationId
    if (!convId || loading || deepLinkHandled.current === convId) return
    if (!conversations.some((c) => c.id === convId)) return
    deepLinkHandled.current = convId
    setSelectedId(convId)
    const updated = markConversationRead(convId)
    if (updated) setConversations((prev) => upsertConversation(prev, updated))
  }, [location.state?.conversationId, loading, conversations])

  useEffect(() => {
    if (!USE_MOCKS) return
    return startInboxLiveSimulator({
      onUpdate: (updated) => {
        setConversations((prev) => upsertConversation(prev, updated))
      },
    })
  }, [])

  const filtered = useMemo(
    () => filterConversations(conversations, { statusFilter, channelFilter, search }),
    [conversations, statusFilter, channelFilter, search],
  )

  const selected = useMemo(
    () => conversations.find((c) => c.id === selectedId) ?? null,
    [conversations, selectedId],
  )

  const selectConversation = useCallback((id) => {
    setSelectedId(id)
    const updated = markConversationRead(id)
    if (updated) setConversations((prev) => upsertConversation(prev, updated))
  }, [])

  const sendMessage = useCallback(async (body, options = {}) => {
    if (!selectedId) return
    const hasProduct = Boolean(options.product)
    if (!hasProduct && !body?.trim()) return
    setSending(true)
    try {
      const updated = await sendMerchantMessage(
        selectedId,
        body?.trim() ?? '',
        options,
      )
      setConversations((prev) => upsertConversation(prev, updated))
    } finally {
      setSending(false)
    }
  }, [selectedId])

  const approveDraft = useCallback(async (editedBody, options = {}) => {
    if (!selectedId) return
    setDraftBusy(true)
    try {
      const updated = await approveAiDraft(selectedId, editedBody, options)
      if (updated) setConversations((prev) => upsertConversation(prev, updated))
    } finally {
      setDraftBusy(false)
    }
  }, [selectedId])

  const rejectDraft = useCallback(async () => {
    if (!selectedId) return
    setDraftBusy(true)
    try {
      const updated = await rejectAiDraft(selectedId)
      if (updated) setConversations((prev) => upsertConversation(prev, updated))
    } finally {
      setDraftBusy(false)
    }
  }, [selectedId])

  const saveNotes = useCallback(async (notes) => {
    if (!selectedId) return
    setSavingNotes(true)
    try {
      const updated = await updateCustomerNotes(selectedId, notes)
      if (updated) setConversations((prev) => upsertConversation(prev, updated))
    } finally {
      setSavingNotes(false)
    }
  }, [selectedId])

  const updateTags = useCallback(async (tags) => {
    if (!selectedId) return
    const updated = await updateConversationTags(selectedId, tags)
    if (updated) setConversations((prev) => upsertConversation(prev, updated))
  }, [selectedId])

  return {
    conversations: filtered,
    allConversations: conversations,
    selected,
    selectedId,
    selectConversation,
    statusFilter,
    setStatusFilter,
    channelFilter,
    setChannelFilter,
    search,
    setSearch,
    loading,
    error,
    sending,
    sendMessage,
    approveDraft,
    rejectDraft,
    draftBusy,
    saveNotes,
    updateTags,
    savingNotes,
    reload: () => load(),
  }
}
