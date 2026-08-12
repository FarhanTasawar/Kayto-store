import { useEffect, useRef, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Send, MessageCircle } from 'lucide-react'
import * as api from '../services/api'
import { useAuth } from '../context/AuthContext.jsx'

export default function Messages() {
  const { user, isVendor, isAdmin } = useAuth()
  const [searchParams] = useSearchParams()
  const [threads, setThreads] = useState([])
  const [loadingThreads, setLoadingThreads] = useState(true)
  const [active, setActive] = useState(null) // { vendor_id, customer_id, other_party_name }
  const [messages, setMessages] = useState([])
  const [body, setBody] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef(null)

  const isSeller = isVendor || isAdmin

  const loadThreads = useCallback(() => {
    setLoadingThreads(true)
    api.getMessageThreads()
      .then((res) => setThreads(res.data))
      .catch(() => setThreads([]))
      .finally(() => setLoadingThreads(false))
  }, [])

  useEffect(() => {
    loadThreads()
  }, [loadThreads])

  // Deep-link support: /messages?vendor_id=...&customer_id=...&order_id=...&product_id=...
  useEffect(() => {
    const vendor_id = searchParams.get('vendor_id')
    const customer_id = searchParams.get('customer_id')
    const other_party_name = searchParams.get('name')
    if (vendor_id) {
      setActive({
        vendor_id,
        customer_id: customer_id || (isSeller ? null : user?.id),
        other_party_name: other_party_name || (isSeller ? 'Customer' : 'Seller'),
        order_id: searchParams.get('order_id') || null,
        product_id: searchParams.get('product_id') || null,
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  const openThread = (t) => {
    setActive({ vendor_id: t.vendor_id, customer_id: t.customer_id, other_party_name: t.other_party_name })
  }

  const loadMessages = useCallback(() => {
    if (!active?.vendor_id || !active?.customer_id) return
    api.getMessageThread({ vendor_id: active.vendor_id, customer_id: active.customer_id, order_id: active.order_id })
      .then((res) => setMessages(res.data))
      .catch(() => setMessages([]))
  }, [active])

  useEffect(() => {
    loadMessages()
    const interval = setInterval(loadMessages, 5000)
    return () => clearInterval(interval)
  }, [loadMessages])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (e) => {
    e.preventDefault()
    if (!body.trim() || !active?.vendor_id) return
    setSending(true)
    setError('')
    try {
      await api.sendMessage({
        vendor_id: active.vendor_id,
        customer_id: isSeller ? active.customer_id : undefined,
        order_id: active.order_id,
        product_id: active.product_id,
        body: body.trim(),
      })
      setBody('')
      loadMessages()
      loadThreads()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to send message')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="container-kayto py-10">
      <p className="eyebrow mb-2">Inbox</p>
      <h1 className="font-display text-3xl font-semibold mb-8">Messages</h1>

      <div className="grid md:grid-cols-3 gap-6 bg-white rounded-2xl shadow-card overflow-hidden" style={{ minHeight: 480 }}>
        <div className="border-r border-line md:col-span-1 max-h-[560px] overflow-y-auto">
          {loadingThreads ? (
            <div className="p-6 text-sm text-ink/50">Loading...</div>
          ) : threads.length === 0 ? (
            <div className="p-6 text-sm text-ink/50">No conversations yet.</div>
          ) : (
            threads.map((t) => {
              const key = `${t.vendor_id}-${t.customer_id}`
              const isActive = active && active.vendor_id === t.vendor_id && active.customer_id === t.customer_id
              return (
                <button
                  key={key}
                  onClick={() => openThread(t)}
                  className={`w-full text-left px-5 py-4 border-b border-line hover:bg-cream transition-colors ${isActive ? 'bg-gold/10' : ''}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm truncate">{t.other_party_name}</span>
                    {t.unread > 0 && (
                      <span className="bg-gold text-ink text-[10px] font-bold rounded-full px-2 py-0.5">{t.unread}</span>
                    )}
                  </div>
                  <p className="text-xs text-ink/50 truncate">{t.last_message}</p>
                </button>
              )
            })
          )}
        </div>

        <div className="md:col-span-2 flex flex-col">
          {!active ? (
            <div className="flex-1 flex flex-col items-center justify-center text-ink/40 p-10">
              <MessageCircle size={40} className="mb-3" />
              <p>Select a conversation to start chatting</p>
            </div>
          ) : (
            <>
              <div className="px-6 py-4 border-b border-line">
                <p className="font-display font-semibold">{active.other_party_name}</p>
              </div>
              <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3 max-h-[420px]">
                {messages.length === 0 ? (
                  <p className="text-sm text-ink/40 text-center mt-10">No messages yet — say hello!</p>
                ) : (
                  messages.map((m) => {
                    const mine = m.sender_id === user?.id
                    return (
                      <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${mine ? 'bg-gold text-ink' : 'bg-cream text-ink'}`}>
                          <p>{m.body}</p>
                          <p className="text-[10px] opacity-60 mt-1">{new Date(m.created_at).toLocaleString()}</p>
                        </div>
                      </div>
                    )
                  })
                )}
                <div ref={bottomRef} />
              </div>
              <form onSubmit={handleSend} className="border-t border-line p-4 flex items-center gap-3">
                <input
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 border border-line rounded-full px-4 py-2.5 text-sm outline-none focus:border-gold"
                />
                <button type="submit" disabled={sending || !body.trim()} className="btn-gold px-4 py-2.5 rounded-full disabled:opacity-50">
                  <Send size={16} />
                </button>
              </form>
              {error && <p className="text-xs text-red-500 px-6 pb-3">{error}</p>}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
