'use client'

import { motion } from 'framer-motion'

interface StatsCardProps {
  title: string
  value: number | string
  subtitle?: string
  icon: string
  color?: string
  pulse?: boolean
}

export default function StatsCard({ title, value, subtitle, icon, color = 'text-white', pulse }: StatsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-900/60 backdrop-blur border border-white/5 rounded-xl p-4 relative overflow-hidden"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wider">{title}</p>
          <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
        <div className="relative">
          <span className="text-2xl">{icon}</span>
          {pulse && (
            <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500 animate-ping" />
          )}
        </div>
      </div>
    </motion.div>
  )
}
