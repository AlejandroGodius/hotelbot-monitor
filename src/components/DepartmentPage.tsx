'use client'

import { useAnalyticsEvents, useTasks } from '@/lib/hooks'
import { AGENT_CONFIG, type AgentType, TASK_STATUS_CONFIG, type TaskStatus } from '@/lib/types'
import StatsCard from './StatsCard'
import LiveFeed from './LiveFeed'
import TaskCard from './TaskCard'

interface DepartmentPageProps {
  agent: AgentType
  taskDepartment?: string
}

export default function DepartmentPage({ agent, taskDepartment }: DepartmentPageProps) {
  const cfg = AGENT_CONFIG[agent]
  const { events, loading: eventsLoading } = useAnalyticsEvents(agent, 100)
  const { tasks, updateTaskStatus, loading: tasksLoading } = useTasks(taskDepartment)

  const routeEvents = events.filter(e => e.event_type === 'agent_routed')
  const handoffs = events.filter(e => e.event_type === 'handoff_executed')
  const issues = events.filter(e => e.event_type === 'issue_detected')
  const taskEvents = events.filter(e => e.event_type === 'task_created')

  // Group tasks by status
  const tasksByStatus = tasks.reduce((acc, task) => {
    acc[task.status] = acc[task.status] || []
    acc[task.status].push(task)
    return acc
  }, {} as Record<string, typeof tasks>)

  const activeTasks = tasks.filter(t => t.status !== 'completed' && t.status !== 'cancelled')
  const resolvedTasks = tasks.filter(t => t.status === 'completed')

  // Tools usage stats
  const toolsUsed: Record<string, number> = {}
  routeEvents.forEach(e => {
    const tools = (e.metadata?.tools_used as string[]) || []
    tools.forEach(t => { toolsUsed[t] = (toolsUsed[t] || 0) + 1 })
  })

  const loading = eventsLoading || tasksLoading

  if (loading) {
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
      <div className="flex items-center gap-3">
        <span className="text-3xl">{cfg.icon}</span>
        <div>
          <h1 className="text-xl font-bold text-white">{cfg.label}</h1>
          <p className="text-sm text-gray-500">
            {routeEvents.length} interacciones · {activeTasks.length} tareas activas
          </p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatsCard
          title="Interacciones"
          value={routeEvents.length}
          icon={cfg.icon}
          color={cfg.color}
        />
        <StatsCard
          title="Tareas activas"
          value={activeTasks.length}
          icon="📋"
          color="text-orange-400"
          pulse={activeTasks.length > 0}
        />
        <StatsCard
          title="Handoffs"
          value={handoffs.length}
          icon="🤝"
          color="text-purple-400"
        />
        <StatsCard
          title="Resueltas"
          value={resolvedTasks.length}
          icon="✅"
          color="text-emerald-400"
        />
      </div>

      {/* Active tasks section */}
      {activeTasks.length > 0 && (
        <div>
          <h2 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            Tareas que requieren atención
          </h2>
          <div className="grid md:grid-cols-2 gap-3">
            {activeTasks.map(task => (
              <TaskCard key={task.id} task={task} onUpdateStatus={updateTaskStatus} />
            ))}
          </div>
        </div>
      )}

      {/* Status pipeline */}
      {tasks.length > 0 && (
        <div>
          <h2 className="text-sm font-medium text-white mb-3">Pipeline de tareas</h2>
          <div className="grid grid-cols-5 gap-2">
            {(['pending', 'assigned', 'in_progress', 'completed', 'cancelled'] as TaskStatus[]).map(status => {
              const stCfg = TASK_STATUS_CONFIG[status]
              const count = tasksByStatus[status]?.length || 0
              return (
                <div key={status} className={`text-center p-3 rounded-lg border ${stCfg.bg} border-white/5`}>
                  <div className="text-lg">{stCfg.icon}</div>
                  <div className={`text-lg font-bold ${stCfg.color}`}>{count}</div>
                  <div className="text-[10px] text-gray-500">{stCfg.label}</div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Live feed filtered to this agent */}
        <LiveFeed events={events} title={`Actividad — ${cfg.label}`} />

        {/* Tools usage */}
        {Object.keys(toolsUsed).length > 0 && (
          <div className="bg-gray-900/60 backdrop-blur border border-white/5 rounded-xl p-4">
            <h3 className="text-sm font-medium text-white mb-4">Herramientas utilizadas</h3>
            <div className="space-y-2">
              {Object.entries(toolsUsed)
                .sort(([, a], [, b]) => b - a)
                .map(([tool, count]) => (
                  <div key={tool} className="flex items-center justify-between text-xs">
                    <span className="text-gray-400 font-mono">{tool}</span>
                    <span className={`${cfg.color} font-medium`}>{count}x</span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Issues detected */}
      {issues.length > 0 && (
        <div className="bg-gray-900/60 backdrop-blur border border-red-500/20 rounded-xl p-4">
          <h3 className="text-sm font-medium text-red-400 mb-3">Incidencias detectadas</h3>
          <div className="space-y-2">
            {issues.map(issue => (
              <div key={issue.id} className="text-xs text-gray-400 flex items-start gap-2">
                <span className="text-red-400 mt-0.5">⚠️</span>
                <span>{(issue.metadata?.description as string) || 'Incidencia sin descripción'}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
