import type { DefaultSession } from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: { id: string; role: string } & DefaultSession['user']
  }
}

export type Role = 'ADMIN' | 'MANAGER' | 'USER' | 'DATA_ENTRY' | 'VIEW_ONLY'

export type ShipmentStatus = 'PENDING' | 'ASSIGNED' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED' | 'DELAYED'
export type VehicleStatus = 'AVAILABLE' | 'IN_TRANSIT' | 'MAINTENANCE' | 'OUT_OF_SERVICE'
export type DriverStatus = 'AVAILABLE' | 'ON_ROUTE' | 'OFF_DUTY' | 'INACTIVE'
export type ItemStatus = 'ACTIVE' | 'INACTIVE' | 'DISCONTINUED'
export type VehicleType = 'TRUCK' | 'VAN' | 'PICKUP' | 'TRAILER' | 'MOTORCYCLE'
