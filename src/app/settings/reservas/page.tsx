'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import DateRangePicker from '@/components/DateRangePicker'

interface Reserva {
  _id: string
  huesped: { _id: string; nombre: string }
  habitacion: { _id: string; numero: number; tipo: string }
  fecha_ingreso: string
  fecha_salida: string
  estado: string
  total: number
}

const estadoBadge: Record<string, string> = {
  pendiente: 'bg-amber-50 text-amber-700 border border-amber-200',
  activa: 'bg-blue-50 text-blue-700 border border-blue-200',
  completada: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  cancelada: 'bg-gray-100 text-gray-500 border border-gray-200',
}
const estadoLabel: Record<string, string> = {
  pendiente: 'Pendiente',
  activa: 'Activa',
  completada: 'Completada',
  cancelada: 'Cancelada',
}

export default function ReservasPage() {
  const [reservas, setReservas] = useState<Reserva[]>([])
  const [huespedes, setHuespedes] = useState<any[]>([])
  const [habitaciones, setHabitaciones] = useState<any[]>([])
  const [form, setForm] = useState({ huesped: '', habitacion: '', fecha_ingreso: '', fecha_salida: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const safeArr = (data: unknown) => (Array.isArray(data) ? data : [])
  const cargar = () =>
    fetch('/api/reservas').then((r) => r.json()).then((d) => setReservas(safeArr(d))).catch(() => setReservas([]))

  useEffect(() => {
    cargar()
    fetch('/api/huespedes').then((r) => r.json()).then((d) => setHuespedes(safeArr(d))).catch(() => setHuespedes([]))
    fetch('/api/habitaciones').then((r) => r.json()).then((d) => setHabitaciones(safeArr(d))).catch(() => setHabitaciones([]))
  }, [])

  const crear = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await fetch('/api/reservas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error || 'Error al crear reserva')
    } else {
      setForm({ huesped: '', habitacion: '', fecha_ingreso: '', fecha_salida: '' })
      cargar()
      fetch('/api/habitaciones').then((r) => r.json()).then((d) => setHabitaciones(safeArr(d))).catch(() => setHabitaciones([]))
    }
    setLoading(false)
  }

  return (
    <div>
      <div className="mb-6">
        <p className="text-[#c9a84c] text-xs uppercase tracking-widest font-medium mb-1">Gestión</p>
        <h1 className="text-2xl md:text-3xl font-bold text-[#1a1a2e]">Reservas</h1>
      </div>

      {/* Formulario */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6 mb-5">
        <h2 className="text-sm font-semibold text-[#1a1a2e] uppercase tracking-wider mb-4">Nueva Reserva</h2>
        <form onSubmit={crear} className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Huésped</label>
            <select required value={form.huesped} onChange={(e) => setForm({ ...form, huesped: e.target.value })}
              className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/40 focus:border-[#c9a84c]">
              <option value="">Seleccionar...</option>
              {huespedes.map((h) => <option key={h._id} value={h._id}>{h.nombre}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Habitación</label>
            <select required value={form.habitacion} onChange={(e) => setForm({ ...form, habitacion: e.target.value, fecha_ingreso: '', fecha_salida: '' })}
              className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/40 focus:border-[#c9a84c]">
              <option value="">Seleccionar...</option>
              {habitaciones.map((h) => (
                <option key={h._id} value={h._id}>#{h.numero} — {h.tipo} (${h.precio_por_noche}/n)</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Fechas de estadía</label>
            {!form.habitacion ? (
              <p className="text-sm text-gray-400 bg-[#f8f7f4] rounded-xl px-4 py-3">
                Selecciona una habitación primero para ver las fechas disponibles.
              </p>
            ) : (
              <>
                <p className="text-xs text-gray-400 mb-1">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm bg-red-100 border border-red-200 inline-block" />
                    <span>Fechas ocupadas</span>
                  </span>
                </p>
                <DateRangePicker
                  habitacionId={form.habitacion}
                  value={{ from: form.fecha_ingreso, to: form.fecha_salida }}
                  onChange={({ from, to }) => setForm({ ...form, fecha_ingreso: from, fecha_salida: to })}
                />
                {form.fecha_ingreso && (
                  <div className="mt-3 flex gap-3 text-sm">
                    <div className="flex-1 bg-[#f8f7f4] rounded-xl px-3 py-2">
                      <p className="text-[10px] text-gray-400 uppercase tracking-wide font-semibold">Check-in</p>
                      <p className="font-semibold text-[#1a1a2e] text-sm">
                        {new Date(form.fecha_ingreso + 'T12:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                    {form.fecha_salida && (
                      <div className="flex-1 bg-[#f8f7f4] rounded-xl px-3 py-2">
                        <p className="text-[10px] text-gray-400 uppercase tracking-wide font-semibold">Check-out</p>
                        <p className="font-semibold text-[#1a1a2e] text-sm">
                          {new Date(form.fecha_salida + 'T12:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={loading}
              className="w-full sm:w-auto bg-[#1a1a2e] text-white px-8 py-2.5 rounded-xl text-sm font-medium hover:bg-[#c9a84c] transition-colors disabled:opacity-50">
              {loading ? 'Guardando...' : '+ Crear Reserva'}
            </button>
          </div>
          {error && (
            <p className="sm:col-span-2 text-sm text-red-500 bg-red-50 border border-red-200 rounded-xl px-4 py-2">{error}</p>
          )}
        </form>
      </div>

      {/* Lista */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-4 md:px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-[#1a1a2e] text-sm md:text-base">Todas las reservas</h2>
          <span className="bg-[#1a1a2e] text-white text-xs font-bold px-2.5 py-1 rounded-full">{reservas.length}</span>
        </div>

        {/* Móvil: tarjetas */}
        <div className="md:hidden divide-y divide-gray-50">
          {reservas.map((r) => (
            <div key={r._id} className="px-4 py-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#1a1a2e] flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {r.huesped?.nombre?.charAt(0).toUpperCase()}
                  </div>
                  <span className="font-medium text-[#1a1a2e] text-sm">{r.huesped?.nombre}</span>
                </div>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${estadoBadge[r.estado]}`}>
                  {estadoLabel[r.estado] ?? r.estado}
                </span>
              </div>
              <div className="flex items-center justify-between ml-10">
                <div className="text-xs text-gray-400">
                  <span>Hab. #{r.habitacion?.numero} · </span>
                  <span>{new Date(r.fecha_ingreso).toLocaleDateString('es')} → {new Date(r.fecha_salida).toLocaleDateString('es')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#1a1a2e]">${r.total.toFixed(2)}</span>
                  <Link href={`/settings/reservas/${r._id}`} className="text-xs text-[#c9a84c] border border-[#c9a84c]/30 px-2 py-1 rounded-lg">Ver</Link>
                </div>
              </div>
            </div>
          ))}
          {reservas.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-4xl mb-3">📋</p>
              <p className="text-gray-400 text-sm">No hay reservas registradas</p>
            </div>
          )}
        </div>

        {/* Escritorio: tabla */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#f8f7f4]">
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Huésped</th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Habitación</th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Check-in</th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Check-out</th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Estado</th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Total</th>
                <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {reservas.map((r) => (
                <tr key={r._id} className="hover:bg-[#f8f7f4] transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#1a1a2e] flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {r.huesped?.nombre?.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm font-medium text-[#1a1a2e]">{r.huesped?.nombre}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-[#1a1a2e]">#{r.habitacion?.numero}</span>
                    <span className="ml-2 text-xs text-gray-400 capitalize">{r.habitacion?.tipo}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{new Date(r.fecha_ingreso).toLocaleDateString('es')}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{new Date(r.fecha_salida).toLocaleDateString('es')}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${estadoBadge[r.estado]}`}>
                      {estadoLabel[r.estado] ?? r.estado}
                    </span>
                  </td>
                  <td className="px-6 py-4"><span className="font-semibold text-[#1a1a2e] text-sm">${r.total.toFixed(2)}</span></td>
                  <td className="px-6 py-4">
                    <Link href={`/settings/reservas/${r._id}`} className="text-xs font-medium text-[#c9a84c] hover:text-[#a8873a] border border-[#c9a84c]/30 hover:border-[#c9a84c] px-3 py-1.5 rounded-lg transition-all">
                      Ver detalle
                    </Link>
                  </td>
                </tr>
              ))}
              {reservas.length === 0 && (
                <tr><td colSpan={7} className="px-6 py-16 text-center"><p className="text-4xl mb-3">📋</p><p className="text-gray-400 text-sm">No hay reservas registradas</p></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
