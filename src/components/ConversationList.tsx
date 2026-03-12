'use client'

import { motion } from 'framer-motion'
import type { Conversation } from '@/lib/types'

interface ConversationListProps {
  conversations: Conversation[]
  title?: string
}

const STATUS_STYLE: Record<string, { label: string; dot: string }> = {
  active: { label: 'Activa', dot: 'bg-emerald-400' },
  handed_off: { label: 'Derivada', dot: 'bg-orange-400' },
  resolved: { label: 'Resuelta', dot: 'bg-gray-500' },
  archived: { label: 'Archivada', dot: 'bg-gray-700' },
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

export default function ConversationList({ conversations, title = 'Conversaciones' }: ConversationListProps) {
  return (
    <div className="bg-gray-900/60 backdrop-blur border border-white/5 rounded-xl overflow-hidden">
      <div className="px-4 py-3 border-b border-white/5">
        <h3 className="text-sm font-medium text-white">{title}</h3>
      </div>
      <div className="divide-y divide-white/[0.03]">
        {conversations.map((conv, i) => {
          const st = STATUS_STYLE[conv.status] || STATUS_STYLE.active
          return (
            <motion.div
              key={conv.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              className="px-4 py-3 hover:bg-white/[0.02] transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${st.dot}`} />
                  <span className="text-xs text-gray-400">{st.label}</span>
                  {conv.context_type && (
                    <span className="text-[10px] text-gray-600 bg-gray-800 px-1.5 py-0.5 rounded">
                      {conv.context_type}
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-gray-600">{timeAgo(conv.updated_at)}</span>
              </div>
              {conv.handoff_reason && (
                <p className="text-xs text-gray-500 mt-1 truncate">{conv.handoff_reason}</p>
              )}
            </motion.div>
          )
        })}
        {conversations.length === 0 && (
          <div className="py-8 text-center text-sm text-gray-600">Sin conversaciones</div>
        )}
      </div>
    </div>
  )
}
