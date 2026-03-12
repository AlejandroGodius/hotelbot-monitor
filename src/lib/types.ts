export type AgentType = 'reception' | 'concierge' | 'housekeeping' | 'maintenance' | 'upselling'

export type TaskStatus = 'pending' | 'assigned' | 'in_progress' | 'completed' | 'cancelled'
export type TaskType = 'cleaning' | 'maintenance' | 'restock' | 'inspection' | 'custom'
export type TaskPriority = 'low' | 'normal' | 'high' | 'urgent'

export interface Task {
  id: string
  property_id: string
  task_type: TaskType
  title: string
  description: string | null
  priority: TaskPriority
  status: TaskStatus
  assigned_to: string | null
  booking_id: string | null
  room_id: string | null
  due_date: string | null
  completed_at: string | null
  completed_by: string | null
  notification_sent: boolean
  guest_phone: string | null
  department: string | null
  created_at: string
  updated_at: string
}

export interface AnalyticsEvent {
  id: number
  property_id: string
  event_type: string
  guest_id: string | null
  metadata: Record<string, unknown>
  created_at: string
}

export interface Conversation {
  id: string
  property_id: string
  guest_id: string
  status: 'active' | 'handed_off' | 'resolved' | 'archived'
  handed_off_to: string | null
  handoff_reason: string | null
  context_type: string | null
  created_at: string
  updated_at: string
}

export interface Message {
  id: string
  conversation_id: string
  property_id: string
  role: 'user' | 'assistant' | 'system' | 'staff'
  content: string
  message_type: string
  metadata: Record<string, unknown> | null
  created_at: string
}

export interface Guest {
  id: string
  property_id: string
  phone: string
  name: string | null
  status: string
  last_message_at: string | null
  created_at: string
}

export interface CampaignSend {
  id: string
  campaign_id: string
  property_id: string
  guest_id: string
  status: string
  scheduled_at: string
  sent_at: string | null
  created_at: string
}

export const AGENT_CONFIG: Record<AgentType, { label: string; color: string; icon: string; bg: string; border: string }> = {
  reception: { label: 'Recepción', color: 'text-blue-400', icon: '🏨', bg: 'bg-blue-500/10', border: 'border-blue-500/30' },
  concierge: { label: 'Concierge', color: 'text-purple-400', icon: '🗺️', bg: 'bg-purple-500/10', border: 'border-purple-500/30' },
  housekeeping: { label: 'Limpieza', color: 'text-green-400', icon: '🧹', bg: 'bg-green-500/10', border: 'border-green-500/30' },
  maintenance: { label: 'Mantenimiento', color: 'text-orange-400', icon: '🔧', bg: 'bg-orange-500/10', border: 'border-orange-500/30' },
  upselling: { label: 'Upselling', color: 'text-yellow-400', icon: '💎', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30' },
}

export const TASK_STATUS_CONFIG: Record<TaskStatus, { label: string; color: string; bg: string; icon: string }> = {
  pending: { label: 'Nueva', color: 'text-red-400', bg: 'bg-red-500/20', icon: '🔴' },
  assigned: { label: 'Recibido', color: 'text-yellow-400', bg: 'bg-yellow-500/20', icon: '👀' },
  in_progress: { label: 'Asistiendo', color: 'text-blue-400', bg: 'bg-blue-500/20', icon: '🔧' },
  completed: { label: 'Resuelto', color: 'text-green-400', bg: 'bg-green-500/20', icon: '✅' },
  cancelled: { label: 'No resuelto', color: 'text-gray-400', bg: 'bg-gray-500/20', icon: '❌' },
}

export const PRIORITY_CONFIG: Record<TaskPriority, { label: string; color: string; pulse: boolean }> = {
  low: { label: 'Baja', color: 'text-gray-400', pulse: false },
  normal: { label: 'Normal', color: 'text-blue-400', pulse: false },
  high: { label: 'Alta', color: 'text-orange-400', pulse: false },
  urgent: { label: 'Urgente', color: 'text-red-400', pulse: true },
}
