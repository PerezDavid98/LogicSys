export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}

export function formatDate(date: Date | string | null): string {
  if (!date) return '-'
  return new Intl.DateTimeFormat('es-CR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(date))
}

export function formatDateTime(date: Date | string | null): string {
  if (!date) return '-'
  return new Intl.DateTimeFormat('es-CR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export function formatCurrency(amount: number | null | undefined): string {
  if (amount == null) return '-'
  return new Intl.NumberFormat('es-CR', {
    style: 'currency',
    currency: 'CRC',
    minimumFractionDigits: 0,
  }).format(amount)
}

export function formatWeight(kg: number | null | undefined): string {
  if (kg == null) return '-'
  if (kg >= 1000) return `${(kg / 1000).toFixed(1)} t`
  return `${kg} kg`
}

export const ROLES: Record<string, { label: string; color: string }> = {
  ADMIN: { label: 'Administrador', color: 'bg-accent/20 text-accent' },
  MANAGER: { label: 'Gerente', color: 'bg-purple-500/20 text-purple-400' },
  USER: { label: 'Usuario', color: 'bg-blue-500/20 text-blue-400' },
  DATA_ENTRY: { label: 'Datos', color: 'bg-green-500/20 text-green-400' },
  VIEW_ONLY: { label: 'Solo Vista', color: 'bg-text-tertiary/20 text-text-secondary' },
}

export const SHIPMENT_STATUS: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'Pendiente', color: 'bg-warning/20 text-warning' },
  ASSIGNED: { label: 'Asignado', color: 'bg-blue-500/20 text-blue-400' },
  IN_TRANSIT: { label: 'En Tránsito', color: 'bg-accent/20 text-accent' },
  DELIVERED: { label: 'Entregado', color: 'bg-success/20 text-success' },
  CANCELLED: { label: 'Cancelado', color: 'bg-error/20 text-error' },
  DELAYED: { label: 'Retrasado', color: 'bg-orange-500/20 text-orange-400' },
}

export const VEHICLE_STATUS: Record<string, { label: string; color: string }> = {
  AVAILABLE: { label: 'Disponible', color: 'bg-success/20 text-success' },
  IN_TRANSIT: { label: 'En Ruta', color: 'bg-accent/20 text-accent' },
  MAINTENANCE: { label: 'Mantenimiento', color: 'bg-warning/20 text-warning' },
  OUT_OF_SERVICE: { label: 'Fuera de Servicio', color: 'bg-error/20 text-error' },
}

export const DRIVER_STATUS: Record<string, { label: string; color: string }> = {
  AVAILABLE: { label: 'Disponible', color: 'bg-success/20 text-success' },
  ON_ROUTE: { label: 'En Ruta', color: 'bg-accent/20 text-accent' },
  OFF_DUTY: { label: 'Libre', color: 'bg-text-tertiary/20 text-text-secondary' },
  INACTIVE: { label: 'Inactivo', color: 'bg-error/20 text-error' },
}

export const VEHICLE_TYPES: Record<string, string> = {
  TRUCK: 'Camión',
  VAN: 'Van',
  PICKUP: 'Pickup',
  TRAILER: 'Trailer',
  MOTORCYCLE: 'Motocicleta',
}

export const INVENTORY_STATUS: Record<string, { label: string; color: string }> = {
  ACTIVE: { label: 'Activo', color: 'bg-success/20 text-success' },
  INACTIVE: { label: 'Inactivo', color: 'bg-text-tertiary/20 text-text-secondary' },
  DISCONTINUED: { label: 'Descontinuado', color: 'bg-error/20 text-error' },
}
