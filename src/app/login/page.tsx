'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()
  const [form, setForm] = useState({ usuario: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const res = await signIn('credentials', {
      usuario: form.usuario,
      password: form.password,
      redirect: false,
    })

    if (res?.error) {
      setError('Usuario o contraseña incorrectos')
    } else {
      router.push('/')
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#0d1f2d' }}>
      {/* Fondo decorativo */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #c9a84c, transparent)' }} />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #c9a84c, transparent)' }} />
      </div>

      <div className="relative w-full max-w-sm mx-4">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-linear-to-br from-[#c9a84c] to-[#a8873a] flex items-center justify-center mx-auto mb-4 shadow-xl">
            <span className="text-3xl">🌴</span>
          </div>
          <h1 className="text-white font-bold text-2xl tracking-wide">DA GRAND</h1>
          <p className="text-[#c9a84c] text-xs uppercase tracking-widest mt-1">Aparta Hotel · Las Galeras</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <h2 className="text-[#0d1f2d] font-bold text-xl mb-1">Bienvenido</h2>
          <p className="text-gray-400 text-sm mb-6">Ingresa tus credenciales para continuar</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                Usuario
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={form.usuario}
                onChange={(e) => setForm({ ...form, usuario: e.target.value })}
                placeholder="recepcion / admin"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/40 focus:border-[#c9a84c] transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                Contraseña
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/40 focus:border-[#c9a84c] transition-all"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600 text-center">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-1 bg-[#0d1f2d] text-white py-3 rounded-xl font-semibold text-sm hover:bg-[#c9a84c] transition-colors disabled:opacity-50"
            >
              {loading ? 'Verificando...' : 'Ingresar'}
            </button>
          </form>

          {/* Credenciales de prueba */}
          <div className="mt-6 pt-5 border-t border-gray-100">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Credenciales</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-[#f8f7f4] rounded-xl p-3">
                <p className="font-semibold text-[#0d1f2d]">Recepción</p>
                <p className="text-gray-400 mt-0.5">recepcion</p>
                <p className="text-gray-400">recepcion123</p>
              </div>
              <div className="bg-[#f8f7f4] rounded-xl p-3">
                <p className="font-semibold text-[#0d1f2d]">Admin</p>
                <p className="text-gray-400 mt-0.5">admin</p>
                <p className="text-gray-400">admin123</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
