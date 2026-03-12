'use client'

import { useStats, useAnalyticsEvents, useTasks, useConversations } from '@/lib/hooks'
import StatsCard from '@/components/StatsCard'
import LiveFeed from '@/components/LiveFeed'
import AgentDistribution from '@/components/AgentDistribution'
import TaskCard from '@/components/TaskCard'
import ConversationList from '@/components/ConversationList'

export default function MasterDashboard() {
  const { stats, loading: statsLoading } = useStats()
  const { events } = useAnalyticsEvents(undefined, 50)
  const { tasks, updateTaskStatus } = useTasks()
  const { conversations } = useConversations()

  const pendingTasks = tasks.filter(t => t.status !== 'completed' && t.status !== 'cancelled')

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex items-center gap-3 text-gray-500">
          <div className="w-5 h-5 border-2 border-gray-600 border-t-white rounded-full animate-spin" />
          Cargando...
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white">Master Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">Vista general de todas las operaciones</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatsCard
          title="Mensajes hoy"
          value={stats.todayMessages}
          icon="💬"
          color="text-blue-400"
        />
        <StatsCard
          title="Conversaciones"
          value={stats.activeConversations}
          subtitle={`${stats.totalConversations} total`}
          icon="🗨️"
          color="text-emerald-400"
        />
        <StatsCard
          title="Tareas pendientes"
          value={stats.pendingTasks}
          subtitle={`${stats.totalTasks} total`}
          icon="📋"
          color="text-orange-400"
          pulse={stats.pendingTasks > 0}
        />
        <StatsCard
          title="Handoffs"
          value={stats.handoffs}
          icon="🤝"
          color="text-purple-400"
        />
      </div>

      {/* Main content */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Left: Live feed */}
        <div className="lg:col-span-2">
          <LiveFeed events={events} />
        </div>

        {/* Right: Agent distribution + conversations */}
        <div className="space-y-4">
          <AgentDistribution distribution={stats.agentDistribution} />
          <ConversationList conversations={conversations.slice(0, 5)} />
        </div>
      </div>

      {/* Pending tasks */}
      {pendingTasks.length > 0 && (
        <div>
          <h2 className="text-sm font-medium text-white mb-3">Tareas activas</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {pendingTasks.map(task => (
              <TaskCard key={task.id} task={task} onUpdateStatus={updateTaskStatus} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
