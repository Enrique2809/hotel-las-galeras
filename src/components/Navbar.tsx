'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'
import { useState } from 'react'

const links = [
  { href: '/settings', label: 'Dashboard', roles: ['admin', 'recepcion'] },
  { href: '/settings/habitaciones', label: 'Habitaciones', roles: ['admin', 'recepcion'] },
  { href: '/settings/huespedes', label: 'Huéspedes', roles: ['admin', 'recepcion'] },
  { href: '/settings/reservas', label: 'Reservas', roles: ['admin', 'recepcion'] },
  { href: '/settings/reportes', label: 'Reportes', roles: ['admin'] },
]

export default function Navbar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const router = useRouter()
  const [menuAbierto, setMenuAbierto] = useState(false)

  if (pathname === '/login') return null

  const rol = (session?.user as any)?.rol ?? ''
  const nombre = session?.user?.name ?? ''
  const visibles = links.filter((l) => l.roles.includes(rol))

  const handleLogout = async () => {
    await signOut({ redirect: false })
    router.push('/login')
  }

  const isActive = (href: string) =>
    href === '/settings' ? pathname === '/settings' : pathname.startsWith(href)

  return (
    <nav className="bg-[#0d1f2d] border-b border-[#c9a84c]/30 shadow-lg relative z-50">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-center h-16">

          {/* Logo */}
          <div className="flex items-center gap-3 mr-6 md:mr-8 shrink-0">
            <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-linear-to-br from-[#c9a84c] to-[#a8873a] flex items-center justify-center shadow-md">
              <span className="text-[#0d1f2d] text-sm md:text-base">🌴</span>
            </div>
            <div className="hidden sm:block">
              <p className="text-white font-bold text-sm leading-none tracking-wide">DA GRAND</p>
              <p className="text-[#c9a84c] text-[10px] uppercase tracking-widest leading-tight">Panel de Gestión</p>
            </div>
            <div className="sm:hidden">
              <p className="text-white font-bold text-sm leading-none">DA GRAND</p>
            </div>
          </div>

          {/* Links escritorio */}
          <div className="hidden md:flex items-center gap-1 flex-1">
            {visibles.map((l) => (
              <Link key={l.href} href={l.href}
                className={`relative px-4 py-5 text-sm font-medium transition-all whitespace-nowrap ${
                  isActive(l.href) ? 'text-[#c9a84c]' : 'text-gray-400 hover:text-white'
                }`}>
                {l.label}
                {isActive(l.href) && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#c9a84c] rounded-t-full" />
                )}
              </Link>
            ))}
          </div>

          {/* Usuario + logout escritorio */}
          <div className="hidden md:flex items-center gap-3 ml-auto">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#c9a84c]/20 border border-[#c9a84c]/40 flex items-center justify-center">
                <span className="text-[#c9a84c] text-xs font-bold">{nombre.charAt(0)}</span>
              </div>
              <div>
                <p className="text-white text-xs font-medium leading-none">{nombre}</p>
                <p className="text-gray-500 text-[10px] capitalize leading-none mt-0.5">{rol}</p>
              </div>
            </div>
            <button onClick={handleLogout}
              className="text-xs text-gray-400 hover:text-red-400 border border-white/10 hover:border-red-400/40 px-3 py-1.5 rounded-lg transition-all">
              Salir
            </button>
          </div>

          {/* Hamburguesa móvil */}
          <button onClick={() => setMenuAbierto(!menuAbierto)}
            className="md:hidden ml-auto flex flex-col gap-1.5 p-2 rounded-lg hover:bg-white/10 transition-colors"
            aria-label="Menú">
            <span className={`block w-5 h-0.5 bg-white transition-all ${menuAbierto ? 'rotate-45 translate-y-2' : ''}`} />
            <span className={`block w-5 h-0.5 bg-white transition-all ${menuAbierto ? 'opacity-0' : ''}`} />
            <span className={`block w-5 h-0.5 bg-white transition-all ${menuAbierto ? '-rotate-45 -translate-y-2' : ''}`} />
          </button>
        </div>
      </div>

      {/* Menú móvil */}
      {menuAbierto && (
        <div className="md:hidden bg-[#0d1f2d] border-t border-[#c9a84c]/20 px-4 pb-4">
          <div className="flex items-center gap-3 py-4 border-b border-white/10 mb-2">
            <div className="w-9 h-9 rounded-full bg-[#c9a84c]/20 border border-[#c9a84c]/40 flex items-center justify-center">
              <span className="text-[#c9a84c] font-bold">{nombre.charAt(0)}</span>
            </div>
            <div>
              <p className="text-white text-sm font-medium">{nombre}</p>
              <p className="text-gray-400 text-xs capitalize">{rol}</p>
            </div>
          </div>
          {visibles.map((l) => (
            <Link key={l.href} href={l.href}
              onClick={() => setMenuAbierto(false)}
              className={`flex items-center px-3 py-3 rounded-xl text-sm font-medium transition-all mb-1 ${
                isActive(l.href)
                  ? 'bg-[#c9a84c]/10 text-[#c9a84c] border border-[#c9a84c]/20'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}>
              {l.label}
            </Link>
          ))}
          <button onClick={handleLogout}
            className="w-full mt-3 text-sm text-red-400 border border-red-400/30 py-2.5 rounded-xl hover:bg-red-400/10 transition-colors">
            Cerrar sesión
          </button>
        </div>
      )}
    </nav>
  )
}
