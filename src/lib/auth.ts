import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { rateLimit } from './rate-limit'

const USUARIOS = [
  {
    id: '1',
    nombre: 'Recepción',
    usuario: 'recepcion',
    passwordHash: process.env.RECEPCION_PASSWORD_HASH ?? '',
    rol: 'recepcion',
  },
  {
    id: '2',
    nombre: 'Administrador',
    usuario: 'admin',
    passwordHash: process.env.ADMIN_PASSWORD_HASH ?? '',
    rol: 'admin',
  },
]

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        usuario: { label: 'Usuario', type: 'text' },
        password: { label: 'Contraseña', type: 'password' },
      },
      async authorize(credentials, req) {
        if (!credentials?.usuario || !credentials?.password) return null
        if (typeof credentials.usuario !== 'string' || typeof credentials.password !== 'string') return null

        const ipHeader =
          (req?.headers?.['x-forwarded-for'] as string | undefined) ??
          (req?.headers?.['x-real-ip'] as string | undefined) ??
          'unknown'
        const ip = ipHeader.split(',')[0]!.trim()
        const usuario = credentials.usuario.toLowerCase().slice(0, 50)

        const ipLimit = await rateLimit({ key: `login:ip:${ip}`, limit: 10, windowSec: 600 })
        const userLimit = await rateLimit({ key: `login:user:${usuario}`, limit: 5, windowSec: 600 })
        if (!ipLimit.ok || !userLimit.ok) return null

        const user = USUARIOS.find((u) => u.usuario === usuario)
        if (!user || !user.passwordHash) {
          // Constant-time-ish: still hash a dummy to avoid revealing user existence
          await bcrypt.compare(credentials.password, '$2b$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalid')
          return null
        }

        const ok = await bcrypt.compare(credentials.password, user.passwordHash)
        if (!ok) return null

        return { id: user.id, name: user.nombre, email: user.usuario, rol: user.rol }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.rol = (user as any).rol
      return token
    },
    async session({ session, token }) {
      if (session.user) (session.user as any).rol = token.rol
      return session
    },
  },
  pages: { signIn: '/login' },
  session: {
    strategy: 'jwt',
    maxAge: 8 * 60 * 60,
  },
  secret: process.env.NEXTAUTH_SECRET,
}
