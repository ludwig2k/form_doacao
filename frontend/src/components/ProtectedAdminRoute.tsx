import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { getAdminToken } from '../auth'

export function ProtectedAdminRoute({ children }: { children: ReactNode }) {
  if (!getAdminToken()) {
    return <Navigate to="/admin/login" replace />
  }
  return children
}
