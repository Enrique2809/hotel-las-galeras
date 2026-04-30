'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'

export default function DetalleReserva() {
  const { id } = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  const esAdmin = (session?.user as any)?.rol === 'admin'

  const [reserva, setReserva] = useState<any>(null)
  const [extra, setExtra] = useState({ descripcion: '', precio: '' })
  const [loading, setLoading] = useState(false)

  const cargar = () =>
    fetch(`/api/reservas/${id}`).then((r) => r.json()).then(setReserva)

  useEffect(() => { cargar() }, [id])

  const agregarExtra = async () => {
    if (!extra.descripcion || !extra.precio) return
    const nuevos = [...reserva.consumos_extra, { descripcion: extra.descripcion, precio: Number(extra.precio) }]
    await fetch(`/api/reservas/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ consumos_extra: nuevos }),
    })
    setExtra({ descripcion: '', precio: '' })
    cargar()
  }

  const mensajeConfirm: Record<string, string> = {
    activa: '¿Confirmar la llegada del huésped (check-in)?',
    completada: '¿Registrar el check-out y completar la reserva?',
    cancelada: '¿Cancelar esta reserva? Esta acción no se puede deshacer.',
  }
  const cambiarEstado = async (estado: string) => {
    if (!confirm(mensajeConfirm[estado] ?? `¿Marcar reserva como "${estado}"?`)) return
    setLoading(true)
    await fetch(`/api/reservas/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado }),
    })
    setLoading(false)
    cargar()
  }

  if (!reserva) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-[#c9a84c] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-gray-500 text-sm">Cargando...</p>
      </div>
    </div>
  )

  const ingreso = new Date(reserva.fecha_ingreso)
  const salida = new Date(reserva.fecha_salida)
  const noches = Math.ceil((salida.getTime() - ingreso.getTime()) / (1000 * 60 * 60 * 24))
  const subtotalHab = noches * (reserva.habitacion?.precio_por_noche || 0)
  const subtotalExtras = reserva.consumos_extra.reduce((a: number, c: any) => a + c.precio, 0)
  const total = subtotalHab + subtotalExtras

  const estadoColor: Record<string, string> = {
    pendiente: 'bg-amber-50 text-amber-700 border-amber-200',
    activa: 'bg-blue-50 text-blue-700 border-blue-200',
    completada: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    cancelada: 'bg-gray-100 text-gray-500 border-gray-200',
  }
  const estadoLabel: Record<string, string> = {
    pendiente: 'Pendiente',
    activa: 'Activa',
    completada: 'Completada',
    cancelada: 'Cancelada',
  }

  return (
    <div className="max-w-2xl">
      <button onClick={() => router.back()}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#1a1a2e] mb-6 transition-colors">
        ← Volver
      </button>

      <div className="mb-8">
        <p className="text-[#c9a84c] text-xs uppercase tracking-widest font-medium mb-1">Reserva</p>
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold text-[#1a1a2e]">Detalle</h1>
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${estadoColor[reserva.estado]}`}>
            {estadoLabel[reserva.estado] ?? reserva.estado}
          </span>
        </div>
      </div>

      {/* Info general */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-5">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Huésped</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#1a1a2e] flex items-center justify-center text-white font-bold shrink-0">
                {reserva.huesped?.nombre?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-[#1a1a2e] text-sm">{reserva.huesped?.nombre}</p>
                <p className="text-gray-400 text-xs font-mono">{reserva.huesped?.documento_identidad}</p>
                <p className="text-gray-400 text-xs">{reserva.huesped?.contacto}</p>
              </div>
            </div>
          </div>
          <div>
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Habitación</p>
            <p className="font-semibold text-[#1a1a2e] text-lg">#{reserva.habitacion?.numero}</p>
            <p className="text-gray-500 text-sm capitalize">{reserva.habitacion?.tipo}</p>
            <p className="text-[#c9a84c] text-sm font-medium">${reserva.habitacion?.precio_por_noche}/noche</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Check-in</p>
            <p className="font-medium text-[#1a1a2e] text-sm">{ingreso.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Check-out</p>
            <p className="font-medium text-[#1a1a2e] text-sm">{salida.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            <p className="text-gray-400 text-xs mt-0.5">{noches} noche{noches !== 1 ? 's' : ''}</p>
          </div>
        </div>
      </div>

      {/* Consumos extra */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-5">
        <h2 className="text-sm font-semibold text-[#1a1a2e] uppercase tracking-wider mb-4">Servicio al Cuarto</h2>

        {reserva.consumos_extra.length > 0 ? (
          <table className="w-full mb-4">
            <thead>
              <tr className="bg-[#f8f7f4] rounded-xl">
                <th className="px-4 py-2 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider rounded-l-xl">Descripción</th>
                <th className="px-4 py-2 text-right text-[10px] font-semibold text-gray-500 uppercase tracking-wider rounded-r-xl">Precio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {reserva.consumos_extra.map((c: any, i: number) => (
                <tr key={i}>
                  <td className="px-4 py-3 text-sm text-[#1a1a2e]">{c.descripcion}</td>
                  <td className="px-4 py-3 text-sm text-right font-medium text-[#1a1a2e]">${c.precio.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-gray-400 text-sm mb-4">Sin consumos extra registrados.</p>
        )}

        {reserva.estado === 'activa' && (
          <div className="flex gap-2 pt-3 border-t border-gray-100">
            <input placeholder="Descripción (ej. Botella de vino)" value={extra.descripcion}
              onChange={(e) => setExtra({ ...extra, descripcion: e.target.value })}
              className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/40 focus:border-[#c9a84c]" />
            <input type="number" placeholder="$0.00" value={extra.precio}
              onChange={(e) => setExtra({ ...extra, precio: e.target.value })}
              className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm w-28 focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/40 focus:border-[#c9a84c]" />
            <button onClick={agregarExtra}
              className="bg-[#1a1a2e] text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-[#c9a84c] transition-colors whitespace-nowrap">
              + Agregar
            </button>
          </div>
        )}
      </div>

      {/* Facturación */}
      <div className="bg-[#1a1a2e] rounded-2xl p-6 mb-6">
        <h2 className="text-sm font-semibold text-[#c9a84c] uppercase tracking-wider mb-4">Facturación</h2>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">{noches} noche{noches !== 1 ? 's' : ''} × ${reserva.habitacion?.precio_por_noche}</span>
            <span className="text-white font-medium">${subtotalHab.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Consumos extra</span>
            <span className="text-white font-medium">${subtotalExtras.toFixed(2)}</span>
          </div>
          <div className="flex justify-between pt-3 border-t border-white/10 mt-3">
            <span className="text-white font-semibold">Total</span>
            <span className="text-[#c9a84c] font-bold text-xl">${total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Acciones — Pendiente */}
      {reserva.estado === 'pendiente' && (
        <div className="flex gap-3">
          <button onClick={() => cambiarEstado('activa')} disabled={loading}
            className="flex-1 bg-[#0d1f2d] text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-[#c9a84c] transition-colors disabled:opacity-50">
            ✓ Confirmar llegada — Check-in
          </button>
          {esAdmin && (
            <button onClick={() => cambiarEstado('cancelada')} disabled={loading}
              className="bg-white border border-red-200 text-red-500 px-5 py-3 rounded-xl text-sm font-medium hover:bg-red-50 transition-colors disabled:opacity-50">
              Cancelar
            </button>
          )}
        </div>
      )}

      {/* Acciones — Activa */}
      {reserva.estado === 'activa' && (
        <div className="flex gap-3">
          {esAdmin && (
            <button onClick={() => cambiarEstado('completada')} disabled={loading}
              className="flex-1 bg-emerald-600 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50">
              ✓ Check-out — Completar
            </button>
          )}
          {esAdmin && (
            <button onClick={() => cambiarEstado('cancelada')} disabled={loading}
              className="bg-white border border-red-200 text-red-500 px-5 py-3 rounded-xl text-sm font-medium hover:bg-red-50 transition-colors disabled:opacity-50">
              Cancelar
            </button>
          )}
          {!esAdmin && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-5 py-3 text-sm text-amber-700">
              <span>🔒</span>
              <span>Solo el administrador puede hacer check-out o cancelar</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
