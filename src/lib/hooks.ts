'use client'

import { useEffect, useState, useCallback } from 'react'
import { supabase, PROPERTY_ID } from './supabase'
import type { Task, AnalyticsEvent, Conversation, Message, Guest } from './types'

export function useTasks(department?: string) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  const fetchTasks = useCallback(async () => {
    let query = supabase
      .from('tasks')
      .select('*')
      .eq('property_id', PROPERTY_ID)
      .order('created_at', { ascending: false })

    if (department) {
      query = query.eq('department', department)
    }

    const { data } = await query
    if (data) setTasks(data)
    setLoading(false)
  }, [department])

  useEffect(() => {
    fetchTasks()

    const channel = supabase
      .channel(`tasks-${department || 'all'}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'tasks',
        filter: `property_id=eq.${PROPERTY_ID}`,
      }, () => {
        fetchTasks()
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [fetchTasks])

  const updateTaskStatus = async (taskId: string, status: Task['status']) => {
    const updates: Partial<Task> = {
      status,
      updated_at: new Date().toISOString(),
    }
    if (status === 'completed') {
      updates.completed_at = new Date().toISOString()
    }
    await supabase.from('tasks').update(updates).eq('id', taskId)
  }

  return { tasks, loading, updateTaskStatus, refetch: fetchTasks }
}

export function useAnalyticsEvents(agent?: string, limit = 50) {
  const [events, setEvents] = useState<AnalyticsEvent[]>([])
  const [loading, setLoading] = useState(true)

  const fetchEvents = useCallback(async () => {
    const { data } = await supabase
      .from('analytics_events')
      .select('*')
      .eq('property_id', PROPERTY_ID)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (data) {
      const filtered = agent
        ? data.filter(e => (e.metadata as Record<string, unknown>)?.agent === agent)
        : data
      setEvents(filtered)
    }
    setLoading(false)
  }, [agent, limit])

  useEffect(() => {
    fetchEvents()

    const channel = supabase
      .channel(`events-${agent || 'all'}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'analytics_events',
        filter: `property_id=eq.${PROPERTY_ID}`,
      }, (payload) => {
        const newEvent = payload.new as AnalyticsEvent
        if (!agent || (newEvent.metadata as Record<string, unknown>)?.agent === agent) {
          setEvents(prev => [newEvent, ...prev].slice(0, limit))
        }
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [fetchEvents, agent, limit])

  return { events, loading }
}

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from('conversations')
        .select('*')
        .eq('property_id', PROPERTY_ID)
        .order('updated_at', { ascending: false })

      if (data) setConversations(data)
      setLoading(false)
    }
    fetch()

    const channel = supabase
      .channel('conversations')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'conversations',
        filter: `property_id=eq.${PROPERTY_ID}`,
      }, () => { fetch() })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  return { conversations, loading }
}

export function useMessages(conversationId?: string) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!conversationId) { setLoading(false); return }

    const fetch = async () => {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })

      if (data) setMessages(data)
      setLoading(false)
    }
    fetch()
  }, [conversationId])

  return { messages, loading }
}

export function useGuests() {
  const [guests, setGuests] = useState<Guest[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from('guests')
        .select('*')
        .eq('property_id', PROPERTY_ID)
        .order('last_message_at', { ascending: false })

      if (data) setGuests(data)
      setLoading(false)
    }
    fetch()
  }, [])

  return { guests, loading }
}

export function useStats() {
  const [stats, setStats] = useState({
    totalMessages: 0,
    totalConversations: 0,
    activeConversations: 0,
    totalTasks: 0,
    pendingTasks: 0,
    handoffs: 0,
    agentDistribution: {} as Record<string, number>,
    todayMessages: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      const today = new Date().toISOString().split('T')[0]

      const [messagesRes, convsRes, tasksRes, eventsRes, todayRes] = await Promise.all([
        supabase.from('messages').select('id', { count: 'exact', head: true }).eq('property_id', PROPERTY_ID),
        supabase.from('conversations').select('id, status').eq('property_id', PROPERTY_ID),
        supabase.from('tasks').select('id, status').eq('property_id', PROPERTY_ID),
        supabase.from('analytics_events').select('metadata').eq('property_id', PROPERTY_ID).eq('event_type', 'agent_routed'),
        supabase.from('messages').select('id', { count: 'exact', head: true }).eq('property_id', PROPERTY_ID).gte('created_at', today),
      ])

      const convs = convsRes.data || []
      const tasks = tasksRes.data || []
      const routeEvents = eventsRes.data || []

      const agentDistribution: Record<string, number> = {}
      routeEvents.forEach(e => {
        const agent = (e.metadata as Record<string, unknown>)?.agent as string
        if (agent) agentDistribution[agent] = (agentDistribution[agent] || 0) + 1
      })

      setStats({
        totalMessages: messagesRes.count || 0,
        totalConversations: convs.length,
        activeConversations: convs.filter(c => c.status === 'active').length,
        totalTasks: tasks.length,
        pendingTasks: tasks.filter(t => t.status === 'pending' || t.status === 'assigned').length,
        handoffs: convs.filter(c => c.status === 'handed_off').length,
        agentDistribution,
        todayMessages: todayRes.count || 0,
      })
      setLoading(false)
    }
    fetch()
  }, [])

  return { stats, loading }
}
