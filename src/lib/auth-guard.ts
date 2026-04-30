import { getServerSession } from 'next-auth'
import { authOptions } from './auth'
import { ValidationError } from './validate'

export type SessionUser = { id: string; name?: string; email?: string; rol: 'admin' | 'recepcion' }

export async function requireSession(): Promise<SessionUser> {
  const session = await getServerSession(authOptions)
  const user = session?.user as SessionUser | undefined
  if (!user) throw new ValidationError('No autenticado', 401)
  return user
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireSession()
  if (user.rol !== 'admin') throw new ValidationError('Sin permisos', 403)
  return user
}
