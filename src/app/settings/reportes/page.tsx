'use client'
import { useEffect, useState } from 'react'

const toInputDate = (d: Date) => d.toISOString().split('T')[0]

export default function ReportesPage() {
  const hoy = new Date()
  const [desde, setDesde] = useState(toInputDate(hoy))
  const [hasta, setHasta] = useState(toInputDate(hoy))
  const [reporte, setReporte] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const cargar = async (d: string, h: string) => {
    setLoading(true)
    const res = await fetch(`/api/reportes?desde=${d}&hasta=${h}`)
    const data = await res.json()
    setReporte(data)
    setLoading(false)
  }

  useEffect(() => { cargar(desde, hasta) }, [])

  const aplicarFiltro = () => cargar(desde, hasta)

  const setRapido = (tipo: string) => {
    const hoy = new Date()
    if (tipo === 'hoy') {
      const d = toInputDate(hoy)
      setDesde(d); setHasta(d); cargar(d, d)
    } else if (tipo === 'semana') {
      const lunes = new Date(hoy)
      lunes.setDate(hoy.getDate() - hoy.getDay() + 1)
      const d = toInputDate(lunes); const h = toInputDate(hoy)
      setDesde(d); setHasta(h); cargar(d, h)
    } else if (tipo === 'mes') {
      const inicio = new Date(hoy.getFullYear(), hoy.getMonth(), 1)
      const d = toInputDate(inicio); const h = toInputDate(hoy)
      setDesde(d); setHasta(h); cargar(d, h)
    }
  }

  const ocupacion = reporte && reporte.totalHabitaciones > 0
    ? Math.round((reporte.habitacionesOcupadas / reporte.totalHabitaciones) * 100)
    : 0

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <p className="text-[#c9a84c] text-xs uppercase tracking-widest font-medium mb-1">Análisis</p>
        <h1 className="text-3xl font-bold text-[#0d1f2d]">Reportes & Ganancias</h1>
      </div>

      {/* Filtro de fechas */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-6">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Desde</label>
            <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)}
              className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/40 focus:border-[#c9a84c]" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Hasta</label>
            <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)}
              className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/40 focus:border-[#c9a84c]" />
          </div>
          <button onClick={aplicarFiltro} disabled={loading}
            className="bg-[#0d1f2d] text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-[#c9a84c] transition-colors disabled:opacity-50">
            {loading ? 'Cargando...' : 'Aplicar'}
          </button>

          {/* Accesos rápidos */}
          <div className="flex gap-2 ml-auto">
            {[
              { key: 'hoy', label: 'Hoy' },
              { key: 'semana', label: 'Esta semana' },
              { key: 'mes', label: 'Este mes' },
            ].map((r) => (
              <button key={r.key} onClick={() => setRapido(r.key)}
                className="text-xs font-medium px-3 py-2 rounded-lg border border-gray-200 text-gray-600 hover:border-[#c9a84c] hover:text-[#c9a84c] transition-all">
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {!reporte ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-2 border-[#c9a84c] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-6">
            <div className="bg-[#0d1f2d] rounded-2xl p-5 shadow-sm border border-[#c9a84c]/30 col-span-2 md:col-span-1">
              <p className="text-[#c9a84c] text-xs font-semibold uppercase tracking-wider mb-2">Ganancias del período</p>
              <p className="text-3xl font-bold text-[#c9a84c]">${reporte.totalGanancias.toFixed(2)}</p>
              <p className="text-gray-400 text-xs mt-1">{reporte.totalCheckouts} checkout{reporte.totalCheckouts !== 1 ? 's' : ''}</p>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">Total Habitaciones</p>
              <p className="text-3xl font-bold text-[#0d1f2d]">{reporte.totalHabitaciones}</p>
              <p className="text-gray-400 text-xs mt-1">en el hotel</p>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">Ocupadas ahora</p>
              <p className="text-3xl font-bold text-red-500">{reporte.habitacionesOcupadas}</p>
              <p className="text-gray-400 text-xs mt-1">habitaciones</p>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">Disponibles ahora</p>
              <p className="text-3xl font-bold text-emerald-500">{reporte.habitacionesLibres}</p>
              <p className="text-gray-400 text-xs mt-1">listas para check-in</p>
            </div>
          </div>

          {/* Ocupación */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-[#0d1f2d] uppercase tracking-wider">Tasa de Ocupación</h2>
              <span className="text-2xl font-bold text-[#0d1f2d]">{ocupacion}%</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
              <div className="h-3 rounded-full transition-all duration-700"
                style={{ width: `${ocupacion}%`, background: 'linear-gradient(90deg, #c9a84c, #a8873a)' }} />
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-xs text-gray-400">{reporte.habitacionesOcupadas} ocupadas</span>
              <span className="text-xs text-gray-400">{reporte.habitacionesLibres} disponibles</span>
            </div>
          </div>

          {/* Tabla de checkouts / ganancias */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-[#0d1f2d] text-base">Reservas Completadas</h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  {desde === hasta ? `el ${new Date(desde + 'T12:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}` : `del ${new Date(desde + 'T12:00:00').toLocaleDateString('es')} al ${new Date(hasta + 'T12:00:00').toLocaleDateString('es')}`}
                </p>
              </div>
              <span className="bg-[#0d1f2d] text-white text-xs font-bold px-2.5 py-1 rounded-full">
                {reporte.reservasCompletadas.length}
              </span>
            </div>

            {reporte.reservasCompletadas.length === 0 ? (
              <div className="py-16 text-center">
                <p className="text-4xl mb-3">💳</p>
                <p className="text-gray-400 text-sm">No hay checkouts en este período</p>
                <p className="text-gray-300 text-xs mt-1">Prueba ampliar el rango de fechas</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-[#f8f7f4]">
                        <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Huésped</th>
                        <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Habitación</th>
                        <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Check-in</th>
                        <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Check-out</th>
                        <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Noches</th>
                        <th className="px-6 py-3 text-right text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {reporte.reservasCompletadas.map((r: any) => {
                        const noches = Math.ceil(
                          (new Date(r.fecha_salida).getTime() - new Date(r.fecha_ingreso).getTime()) / (1000 * 60 * 60 * 24)
                        )
                        return (
                          <tr key={r._id} className="hover:bg-[#f8f7f4] transition-colors">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-[#0d1f2d] flex items-center justify-center text-white text-xs font-bold shrink-0">
                                  {r.huesped?.nombre?.charAt(0).toUpperCase()}
                                </div>
                                <span className="text-sm font-medium text-[#0d1f2d]">{r.huesped?.nombre}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-sm font-medium text-[#0d1f2d]">#{r.habitacion?.numero}</span>
                              <span className="ml-2 text-xs text-gray-400 capitalize">{r.habitacion?.tipo}</span>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">{new Date(r.fecha_ingreso).toLocaleDateString('es')}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{new Date(r.fecha_salida).toLocaleDateString('es')}</td>
                            <td className="px-6 py-4 text-sm text-gray-500">{noches}n</td>
                            <td className="px-6 py-4 text-right">
                              <span className="font-bold text-[#0d1f2d] text-sm">${r.total.toFixed(2)}</span>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                    {/* Total row */}
                    <tfoot>
                      <tr className="bg-[#0d1f2d]">
                        <td colSpan={5} className="px-6 py-4 text-sm font-semibold text-[#c9a84c] uppercase tracking-wider">
                          Total del período
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="text-lg font-bold text-[#c9a84c]">${reporte.totalGanancias.toFixed(2)}</span>
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </>
            )}
          </div>

          {/* Reservas activas */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-[#0d1f2d] text-base">Reservas Activas Ahora</h2>
              <span className="bg-blue-600 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                {reporte.reservasActivas.length}
              </span>
            </div>
            {reporte.reservasActivas.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-gray-400 text-sm">No hay reservas activas en este momento</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-[#f8f7f4]">
                      <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Huésped</th>
                      <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Habitación</th>
                      <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Check-in</th>
                      <th className="px-6 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Check-out est.</th>
                      <th className="px-6 py-3 text-right text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Total est.</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {reporte.reservasActivas.map((r: any) => (
                      <tr key={r._id} className="hover:bg-[#f8f7f4] transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                              {r.huesped?.nombre?.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-sm font-medium text-[#0d1f2d]">{r.huesped?.nombre}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm font-medium text-[#0d1f2d]">#{r.habitacion?.numero}</span>
                          <span className="ml-2 text-xs text-gray-400 capitalize">{r.habitacion?.tipo}</span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">{new Date(r.fecha_ingreso).toLocaleDateString('es')}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{new Date(r.fecha_salida).toLocaleDateString('es')}</td>
                        <td className="px-6 py-4 text-right">
                          <span className="font-semibold text-[#0d1f2d] text-sm">${r.total.toFixed(2)}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
