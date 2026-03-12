'use client'

import { motion } from 'framer-motion'
import { AGENT_CONFIG, type AgentType } from '@/lib/types'

interface AgentDistributionProps {
  distribution: Record<string, number>
}

export default function AgentDistribution({ distribution }: AgentDistributionProps) {
  const total = Object.values(distribution).reduce((a, b) => a + b, 0)
  if (total === 0) return null

  const sorted = Object.entries(distribution).sort(([, a], [, b]) => b - a)

  return (
    <div className="bg-gray-900/60 backdrop-blur border border-white/5 rounded-xl p-4">
      <h3 className="text-sm font-medium text-white mb-4">Distribución por agente</h3>
      <div className="space-y-3">
        {sorted.map(([agent, count]) => {
          const cfg = AGENT_CONFIG[agent as AgentType]
          if (!cfg) return null
          const pct = Math.round((count / total) * 100)
          return (
            <div key={agent}>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="flex items-center gap-1.5">
                  <span>{cfg.icon}</span>
                  <span className={cfg.color}>{cfg.label}</span>
                </span>
                <span className="text-gray-500">{count} ({pct}%)</span>
              </div>
              <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className={`h-full rounded-full ${cfg.bg.replace('/10', '/60')}`}
                />
              </div>
            </div>
          )
        })}
      </div>
      <div className="mt-3 pt-3 border-t border-white/5 text-xs text-gray-500">
        Total: {total} interacciones
      </div>
    </div>
  )
}
