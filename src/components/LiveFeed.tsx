'use client'

import { motion, AnimatePresence } from 'framer-motion'
import type { AnalyticsEvent } from '@/lib/types'
import { AGENT_CONFIG } from '@/lib/types'

interface LiveFeedProps {
  events: AnalyticsEvent[]
  maxItems?: number
  title?: string
}

const EVENT_LABELS: Record<string, { label: string; color: string; icon: string }> = {
  message_sent: { label: 'Mensaje', color: 'text-blue-400', icon: '💬' },
  agent_routed: { label: 'Routing', color: 'text-purple-400', icon: '🔀' },
  handoff_executed: { label: 'Handoff', color: 'text-orange-400', icon: '🤝' },
  handoff_duplicate: { label: 'Handoff dup.', color: 'text-gray-500', icon: '🔄' },
  task_created: { label: 'Tarea', color: 'text-green-400', icon: '📋' },
  issue_detected: { label: 'Incidencia', color: 'text-red-400', icon: '⚠️' },
  campaign_sent: { label: 'Campaña', color: 'text-yellow-400', icon: '📣' },
  audio_transcribed: { label: 'Audio', color: 'text-cyan-400', icon: '🎙️' },
  health_check: { label: 'Health', color: 'text-emerald-400', icon: '💚' },
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'ahora'
  if (mins < 60) return `${mins}m`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h`
  return `${Math.floor(hours / 24)}d`
}

function getEventDescription(event: AnalyticsEvent): string {
  const meta = event.metadata || {}
  const agent = meta.agent as string | undefined
  const agentLabel = agent ? AGENT_CONFIG[agent as keyof typeof AGENT_CONFIG]?.label || agent : ''

  switch (event.event_type) {
    case 'agent_routed':
      return `→ ${agentLabel} (${((meta.confidence as number) * 100).toFixed(0)}%)`
    case 'handoff_executed':
      return (meta.reason as string) || 'Derivado a staff'
    case 'task_created':
      return `${meta.task_type || ''} — ${meta.issue || meta.department || ''}`
    case 'issue_detected':
      return (meta.description as string) || 'Incidencia detectada'
    case 'campaign_sent':
      return `Tipo: ${meta.campaign_type || 'custom'}`
    case 'message_sent':
      return agentLabel ? `via ${agentLabel}` : ''
    default:
      return ''
  }
}

export default function LiveFeed({ events, maxItems = 20, title = 'Actividad en vivo' }: LiveFeedProps) {
  const displayed = events.slice(0, maxItems)

  return (
    <div className="bg-gray-900/60 backdrop-blur border border-white/5 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <h3 className="text-sm font-medium text-white">{title}</h3>
        </div>
        <span className="text-xs text-gray-500">{events.length} eventos</span>
      </div>
      <div className="max-h-[500px] overflow-y-auto">
        <AnimatePresence initial={false}>
          {displayed.map(event => {
            const cfg = EVENT_LABELS[event.event_type] || { label: event.event_type, color: 'text-gray-400', icon: '📌' }
            const desc = getEventDescription(event)
            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-start gap-3 px-4 py-3 border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors"
              >
                <span className="text-sm mt-0.5">{cfg.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-medium ${cfg.color}`}>{cfg.label}</span>
                    {desc && <span className="text-xs text-gray-500 truncate">{desc}</span>}
                  </div>
                </div>
                <span className="text-[10px] text-gray-600 whitespace-nowrap mt-0.5">{timeAgo(event.created_at)}</span>
              </motion.div>
            )
          })}
        </AnimatePresence>
        {displayed.length === 0 && (
          <div className="py-12 text-center text-sm text-gray-600">
            Sin actividad reciente
          </div>
        )}
      </div>
    </div>
  )
}
