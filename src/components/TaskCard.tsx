'use client'

import { motion, AnimatePresence } from 'framer-motion'
import type { Task } from '@/lib/types'
import { TASK_STATUS_CONFIG, PRIORITY_CONFIG } from '@/lib/types'

interface TaskCardProps {
  task: Task
  onUpdateStatus: (taskId: string, status: Task['status']) => void
}

const STATUS_TRANSITIONS: Record<string, { label: string; next: Task['status']; style: string }[]> = {
  pending: [
    { label: 'Recibido', next: 'assigned', style: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30 hover:bg-yellow-500/30' },
  ],
  assigned: [
    { label: 'Asistiendo', next: 'in_progress', style: 'bg-blue-500/20 text-blue-300 border-blue-500/30 hover:bg-blue-500/30' },
  ],
  in_progress: [
    { label: 'Resuelto', next: 'completed', style: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/30' },
    { label: 'No resuelto', next: 'cancelled', style: 'bg-red-500/20 text-red-300 border-red-500/30 hover:bg-red-500/30' },
  ],
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Ahora'
  if (mins < 60) return `${mins}m`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h`
  return `${Math.floor(hours / 24)}d`
}

export default function TaskCard({ task, onUpdateStatus }: TaskCardProps) {
  const statusCfg = TASK_STATUS_CONFIG[task.status]
  const priorityCfg = PRIORITY_CONFIG[task.priority]
  const transitions = STATUS_TRANSITIONS[task.status] || []
  const isUrgent = task.priority === 'urgent' || task.priority === 'high'

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`bg-gray-900/60 backdrop-blur border rounded-xl p-4 transition-all ${
        isUrgent && task.status === 'pending'
          ? 'border-red-500/50 shadow-lg shadow-red-500/10 animate-pulse-subtle'
          : 'border-white/5'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${statusCfg.bg} ${statusCfg.color}`}>
              {statusCfg.icon} {statusCfg.label}
            </span>
            <span className={`text-xs ${priorityCfg.color}`}>
              {priorityCfg.label}
            </span>
          </div>
          <h3 className="text-sm font-medium text-white truncate">{task.title}</h3>
          {task.description && (
            <p className="text-xs text-gray-400 mt-1 line-clamp-2">{task.description}</p>
          )}
        </div>
        <span className="text-xs text-gray-600 whitespace-nowrap">{timeAgo(task.created_at)}</span>
      </div>

      {/* Meta info */}
      <div className="flex items-center gap-3 mt-3 text-xs text-gray-500">
        {task.department && (
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-gray-600" />
            {task.department}
          </span>
        )}
        {task.guest_phone && (
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-gray-600" />
            {task.guest_phone}
          </span>
        )}
        <span className="capitalize">{task.task_type}</span>
      </div>

      {/* Action buttons */}
      <AnimatePresence>
        {transitions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="flex gap-2 mt-3 pt-3 border-t border-white/5"
          >
            {transitions.map(t => (
              <button
                key={t.next}
                onClick={() => onUpdateStatus(task.id, t.next)}
                className={`flex-1 text-xs font-medium py-2 px-3 rounded-lg border transition-all active:scale-95 ${t.style}`}
              >
                {t.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
