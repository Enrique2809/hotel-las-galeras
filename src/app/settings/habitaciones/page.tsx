'use client'
import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'

interface Habitacion {
  _id: string
  numero: number
  tipo: string
  precio_por_noche: number
  esta_disponible: boolean
}

const TIPOS = ['doble', 'suite']
const tipoIcon: Record<string, string> = { simple: '🛏️', doble: '🛏️🛏️', suite: '👑' }

export default function HabitacionesPage() {
  const { data: session } = useSession()
  const esAdmin = (session?.user as any)?.rol === 'admin'

  const [habitaciones, setHabitaciones] = useState<Habitacion[]>([])
  const [filtroTipo, setFiltroTipo] = useState('')
  const [filtroDisp, setFiltroDisp] = useState('')
  const [form, setForm] = useState({ numero: '', tipo: 'doble', precio_por_noche: '' })
  const [loading, setLoading] = useState(false)

  const cargar = () => {
    const params = new URLSearchParams()
    if (filtroTipo) params.set('tipo', filtroTipo)
    if (filtroDisp !== '') params.set('disponible', filtroDisp)
    fetch(`/api/habitaciones?${params}`)
      .then((r) => r.json())
      .then((d) => setHabitaciones(Array.isArray(d) ? d : []))
      .catch(() => setHabitaciones([]))
  }

  useEffect(cargar, [filtroTipo, filtroDisp])

  const crear = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    await fetch('/api/habitaciones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, numero: Number(form.numero), precio_por_noche: Number(form.precio_por_noche) }),
    })
    setForm({ numero: '', tipo: 'simple', precio_por_noche: '' })
    setLoading(false)
    cargar()
  }

  const eliminar = async (id: string) => {
    if (!confirm('¿Eliminar habitación?')) return
    await fetch(`/api/habitaciones/${id}`, { method: 'DELETE' })
    cargar()
  }

  return (
    <div>
      <div className="mb-6">
        <p className="text-[#c9a84c] text-xs uppercase tracking-widest font-medium mb-1">Gestión</p>
        <h1 className="text-2xl md:text-3xl font-bold text-[#1a1a2e]">Habitaciones</h1>
      </div>

      {/* Formulario */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6 mb-5">
        <h2 className="text-sm font-semibold text-[#1a1a2e] uppercase tracking-wider mb-4">Nueva Habitación</h2>
        <form onSubmit={crear} className="grid grid-cols-1 sm:grid-cols-2 md:flex md:flex-wrap gap-3 md:gap-4 md:items-end">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Número</label>
            <input type="number" required value={form.numero}
              onChange={(e) => setForm({ ...form, numero: e.target.value })}
              className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm w-full md:w-28 focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/40 focus:border-[#c9a84c]" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Tipo</label>
            <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}
              className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/40 focus:border-[#c9a84c]">
              {TIPOS.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Precio / noche ($)</label>
            <input type="number" required value={form.precio_por_noche}
              onChange={(e) => setForm({ ...form, precio_por_noche: e.target.value })}
              className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm w-full md:w-36 focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/40 focus:border-[#c9a84c]" />
          </div>
          <button type="submit" disabled={loading}
            className="sm:col-span-2 md:col-auto bg-[#1a1a2e] text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-[#c9a84c] transition-colors disabled:opacity-50 w-full md:w-auto">
            {loading ? 'Guardando...' : '+ Agregar'}
          </button>
        </form>
      </div>

      {/* Filtros */}
      <div className="flex gap-3 mb-4 overflow-x-auto pb-1">
        <select value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value)}
          className="border border-gray-200 rounded-xl px-4 py-2 text-sm bg-white focus:outline-none shrink-0">
          <option value="">Todos los tipos</option>
          {TIPOS.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
        </select>
        <select value={filtroDisp} onChange={(e) => setFiltroDisp(e.target.value)}
          className="border border-gray-200 rounded-xl px-4 py-2 text-sm bg-white focus:outline-none shrink-0">
          <option value="">Cualquier estado</option>
          <option value="true">Disponibles</option>
          <option value="false">Ocupadas</option>
        </select>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-4 md:px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-[#1a1a2e] text-sm md:text-base">Listado</h2>
          <span className="bg-[#1a1a2e] text-white text-xs font-bold px-2.5 py-1 rounded-full">{habitaciones.length}</span>
        </div>

        {/* Móvil: tarjetas */}
        <div className="md:hidden divide-y divide-gray-50">
          {habitaciones.map((h) => (
            <div key={h._id} className="px-4 py-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-xl shrink-0">{tipoIcon[h.tipo] || '🛏️'}</span>
                <div className="min-w-0">
                  <p className="font-bold text-[#1a1a2e] text-sm">#{h.numero} <span className="font-normal capitalize text-gray-500">{h.tipo}</span></p>
                  <p className="text-xs text-gray-400">${h.precio_por_noche}/noche</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${h.esta_disponible ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${h.esta_disponible ? 'bg-emerald-500' : 'bg-red-500'}`} />
                  {h.esta_disponible ? 'Libre' : 'Ocupada'}
                </span>
                {esAdmin && (
                  <button onClick={() => eliminar(h._id)} className="text-xs text-red-400 border border-red-200 px-2 py-1 rounded-lg">✕</button>
                )}
              </div>
            </div>
          ))}
          {habitaciones.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-4xl mb-3">🏨</p>
              <p className="text-gray-400 text-sm">No hay habitaciones registradas</p>
            </div>
          )}
        </div>

        {/* Escritorio: tabla */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#f8f7f4]">
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Número</th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Tipo</th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Precio / noche</th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Estado</th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {habitaciones.map((h) => (
                <tr key={h._id} className="hover:bg-[#f8f7f4] transition-colors">
                  <td className="px-6 py-4"><span className="font-bold text-[#1a1a2e] text-sm">#{h.numero}</span></td>
                  <td className="px-6 py-4">
                    <span className="text-base mr-2">{tipoIcon[h.tipo] || '🛏️'}</span>
                    <span className="text-sm text-[#1a1a2e] capitalize font-medium">{h.tipo}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-semibold text-[#1a1a2e] text-sm">${h.precio_por_noche}</span>
                    <span className="text-gray-400 text-xs ml-1">/noche</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${h.esta_disponible ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${h.esta_disponible ? 'bg-emerald-500' : 'bg-red-500'}`} />
                      {h.esta_disponible ? 'Disponible' : 'Ocupada'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {esAdmin ? (
                      <button onClick={() => eliminar(h._id)} className="text-xs font-medium text-red-400 hover:text-red-600 border border-red-200 hover:border-red-400 px-3 py-1.5 rounded-lg transition-all">Eliminar</button>
                    ) : <span className="text-xs text-gray-300">—</span>}
                  </td>
                </tr>
              ))}
              {habitaciones.length === 0 && (
                <tr><td colSpan={5} className="px-6 py-16 text-center"><p className="text-4xl mb-3">🏨</p><p className="text-gray-400 text-sm">No hay habitaciones registradas</p></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
