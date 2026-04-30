'use client'
import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'

interface Huesped {
  _id: string
  nombre: string
  documento_identidad: string
  contacto: string
  email?: string
}

export default function HuespedesPage() {
  const { data: session } = useSession()
  const esAdmin = (session?.user as any)?.rol === 'admin'

  const [huespedes, setHuespedes] = useState<Huesped[]>([])
  const [form, setForm] = useState({ nombre: '', documento_identidad: '', contacto: '', email: '' })
  const [loading, setLoading] = useState(false)

  const cargar = () =>
    fetch('/api/huespedes')
      .then((r) => r.json())
      .then((d) => setHuespedes(Array.isArray(d) ? d : []))
      .catch(() => setHuespedes([]))
  useEffect(() => { cargar() }, [])

  const crear = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    await fetch('/api/huespedes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setForm({ nombre: '', documento_identidad: '', contacto: '', email: '' })
    setLoading(false)
    cargar()
  }

  const eliminar = async (id: string) => {
    if (!confirm('¿Eliminar huésped?')) return
    await fetch(`/api/huespedes/${id}`, { method: 'DELETE' })
    cargar()
  }

  return (
    <div>
      <div className="mb-6">
        <p className="text-[#c9a84c] text-xs uppercase tracking-widest font-medium mb-1">Gestión</p>
        <h1 className="text-2xl md:text-3xl font-bold text-[#1a1a2e]">Huéspedes</h1>
      </div>

      {/* Formulario */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6 mb-5">
        <h2 className="text-sm font-semibold text-[#1a1a2e] uppercase tracking-wider mb-4">Registrar Huésped</h2>
        <form onSubmit={crear} className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Nombre completo</label>
            <input required value={form.nombre} placeholder="Ej. Juan García"
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/40 focus:border-[#c9a84c]" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Documento de identidad</label>
            <input required value={form.documento_identidad} placeholder="Ej. 1234567890"
              onChange={(e) => setForm({ ...form, documento_identidad: e.target.value })}
              className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/40 focus:border-[#c9a84c]" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Contacto / Teléfono</label>
            <input required value={form.contacto} placeholder="Ej. 829-555-1234"
              onChange={(e) => setForm({ ...form, contacto: e.target.value })}
              className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/40 focus:border-[#c9a84c]" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Correo electrónico</label>
            <input type="email" value={form.email} placeholder="Ej. juan@correo.com"
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/40 focus:border-[#c9a84c]" />
          </div>
          <div className="flex items-end">
            <button type="submit" disabled={loading}
              className="w-full bg-[#1a1a2e] text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-[#c9a84c] transition-colors disabled:opacity-50">
              {loading ? 'Guardando...' : '+ Registrar'}
            </button>
          </div>
        </form>
      </div>

      {/* Lista */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-4 md:px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-[#1a1a2e] text-sm md:text-base">Huéspedes registrados</h2>
          <span className="bg-[#1a1a2e] text-white text-xs font-bold px-2.5 py-1 rounded-full">{huespedes.length}</span>
        </div>

        {/* Móvil: tarjetas */}
        <div className="md:hidden divide-y divide-gray-50">
          {huespedes.map((h) => (
            <div key={h._id} className="px-4 py-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#1a1a2e] flex items-center justify-center text-white font-bold shrink-0">
                {h.nombre.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-[#1a1a2e] text-sm truncate">{h.nombre}</p>
                <p className="text-xs text-gray-400 font-mono">{h.documento_identidad}</p>
                <p className="text-xs text-gray-400">{h.contacto}</p>
                {h.email && <p className="text-xs text-gray-400">{h.email}</p>}
              </div>
              {esAdmin && (
                <button onClick={() => eliminar(h._id)} className="text-xs text-red-400 border border-red-200 px-2 py-1 rounded-lg shrink-0">✕</button>
              )}
            </div>
          ))}
          {huespedes.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-4xl mb-3">👤</p>
              <p className="text-gray-400 text-sm">No hay huéspedes registrados</p>
            </div>
          )}
        </div>

        {/* Escritorio: tabla */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#f8f7f4]">
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Huésped</th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Documento</th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Contacto</th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Correo</th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {huespedes.map((h) => (
                <tr key={h._id} className="hover:bg-[#f8f7f4] transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#1a1a2e] flex items-center justify-center text-white text-sm font-bold shrink-0">
                        {h.nombre.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium text-[#1a1a2e] text-sm">{h.nombre}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 font-mono">{h.documento_identidad}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{h.contacto}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{h.email || <span className="text-gray-300">—</span>}</td>
                  <td className="px-6 py-4">
                    {esAdmin ? (
                      <button onClick={() => eliminar(h._id)} className="text-xs font-medium text-red-400 hover:text-red-600 border border-red-200 hover:border-red-400 px-3 py-1.5 rounded-lg transition-all">Eliminar</button>
                    ) : <span className="text-xs text-gray-300">—</span>}
                  </td>
                </tr>
              ))}
              {huespedes.length === 0 && (
                <tr><td colSpan={5} className="px-6 py-16 text-center"><p className="text-4xl mb-3">👤</p><p className="text-gray-400 text-sm">No hay huéspedes registrados</p></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
