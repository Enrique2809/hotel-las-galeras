'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Reporte {
  totalHabitaciones: number
  habitacionesOcupadas: number
  habitacionesLibres: number
  totalGanancias: number
  reservasActivas: any[]
}

export default function Dashboard() {
  const [reporte, setReporte] = useState<Reporte | null>(null)

  useEffect(() => {
    fetch('/api/reportes')
      .then((r) => r.json())
      .then((data) => {
        if (data && typeof data === 'object' && Array.isArray(data.reservasActivas)) {
          setReporte(data)
        } else {
          setReporte({
            totalHabitaciones: 0,
            habitacionesOcupadas: 0,
            habitacionesLibres: 0,
            totalGanancias: 0,
            reservasActivas: [],
          })
        }
      })
      .catch(() =>
        setReporte({
          totalHabitaciones: 0,
          habitacionesOcupadas: 0,
          habitacionesLibres: 0,
          totalGanancias: 0,
          reservasActivas: [],
        })
      )
  }, [])

  if (!reporte) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-[#c9a84c] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-gray-500 text-sm">Cargando...</p>
      </div>
    </div>
  )

  const today = new Date().toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <div>
      <div className="mb-6">
        <p className="text-[#c9a84c] text-xs tracking-widest font-medium mb-1 capitalize">{today}</p>
        <h1 className="text-2xl md:text-3xl font-bold text-[#1a1a2e]">Panel de Control</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5 mb-6 md:mb-10">
        <StatCard label="Habitaciones" value={reporte.totalHabitaciones} icon="🏨" />
        <StatCard label="Ocupadas" value={reporte.habitacionesOcupadas} icon="🔴" red />
        <StatCard label="Disponibles" value={reporte.habitacionesLibres} icon="✅" green />
        <StatCard label="Ingresos Hoy" value={`$${(reporte.totalGanancias ?? 0).toFixed(2)}`} icon="💰" gold />
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-4 md:px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-[#1a1a2e] text-sm md:text-base">Reservas Activas</h2>
          <span className="bg-[#1a1a2e] text-white text-xs font-bold px-2.5 py-1 rounded-full">
            {reporte.reservasActivas.length}
          </span>
        </div>

        {reporte.reservasActivas.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-4xl mb-3">🛎️</p>
            <p className="text-gray-400 text-sm">No hay reservas activas</p>
          </div>
        ) : (
          <>
            {/* Vista móvil: tarjetas */}
            <div className="md:hidden divide-y divide-gray-50">
              {reporte.reservasActivas.map((r) => (
                <div key={r._id} className="px-4 py-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-[#1a1a2e] flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {r.huesped?.nombre?.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium text-[#1a1a2e] text-sm">{r.huesped?.nombre}</span>
                    </div>
                    <Link href={`/settings/reservas/${r._id}`}
                      className="text-xs font-medium text-[#c9a84c] border border-[#c9a84c]/30 px-2.5 py-1 rounded-lg">
                      Ver
                    </Link>
                  </div>
                  <div className="flex gap-4 text-xs text-gray-500 ml-10">
                    <span>Hab. #{r.habitacion?.numero}</span>
                    <span>{new Date(r.fecha_ingreso).toLocaleDateString('es')} → {new Date(r.fecha_salida).toLocaleDateString('es')}</span>
                  </div>
                </div>
              ))}
            </div>
            {/* Vista escritorio: tabla */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-[#f8f7f4]">
                    <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Huésped</th>
                    <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Habitación</th>
                    <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Check-in</th>
                    <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Check-out</th>
                    <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {reporte.reservasActivas.map((r) => (
                    <tr key={r._id} className="hover:bg-[#f8f7f4] transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#1a1a2e] flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {r.huesped?.nombre?.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium text-[#1a1a2e] text-sm">{r.huesped?.nombre}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-[#1a1a2e] font-medium">#{r.habitacion?.numero}</span>
                        <span className="ml-2 text-xs text-gray-400 capitalize">{r.habitacion?.tipo}</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{new Date(r.fecha_ingreso).toLocaleDateString('es')}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{new Date(r.fecha_salida).toLocaleDateString('es')}</td>
                      <td className="px-6 py-4">
                        <Link href={`/settings/reservas/${r._id}`}
                          className="text-xs font-medium text-[#c9a84c] hover:text-[#a8873a] border border-[#c9a84c]/30 hover:border-[#c9a84c] px-3 py-1.5 rounded-lg transition-all">
                          Ver detalle
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function StatCard({ label, value, icon, gold, red, green }: { label: string; value: any; icon: string; gold?: boolean; red?: boolean; green?: boolean }) {
  const base = gold ? 'bg-[#1a1a2e] border-[#c9a84c]/30' : 'bg-white border-gray-100'
  const val = gold ? 'text-[#c9a84c]' : red ? 'text-red-500' : green ? 'text-emerald-500' : 'text-[#1a1a2e]'
  const lbl = gold ? 'text-[#c9a84c]/70' : 'text-gray-400'
  return (
    <div className={`rounded-2xl p-4 md:p-5 shadow-sm border ${base}`}>
      <div className="flex items-center justify-between mb-2 md:mb-3">
        <span className="text-lg md:text-xl">{icon}</span>
      </div>
      <p className={`text-2xl md:text-3xl font-bold ${val}`}>{value}</p>
      <p className={`text-xs mt-1 ${lbl}`}>{label}</p>
    </div>
  )
}
