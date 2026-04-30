'use client'
import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import DateRangePicker from '@/components/DateRangePicker'

const tipoLabel: Record<string, string> = {
  doble: 'Apartamento Doble',
  suite: 'Master Suite con Jacuzzi',
}
const tipoIcon: Record<string, string> = { doble: '🛏️🛏️', suite: '👑' }
const tipoInfo: Record<string, { titulo: string; icon: string }> = {
  doble: { titulo: 'Apartamento Doble', icon: '🛏️🛏️' },
  suite: { titulo: 'Master Suite con Jacuzzi', icon: '👑' },
}

const tipoFotos: Record<string, string[]> = {
  doble: [
    '/images/doble/habitacion-1.jpeg',
    '/images/doble/habitacion-2.jpeg',
    '/images/doble/habitacion-3.jpeg',
    '/images/doble/sala.jpeg',
    '/images/doble/balcon.jpeg',
    '/images/doble/cocina.jpeg',
  ],
  suite: [
    '/images/suite/habitacion-1.jpeg',
    '/images/suite/habitacion-2.jpeg',
    '/images/suite/habitacion-3.jpeg',
    '/images/suite/sala.jpeg',
    '/images/suite/sala-2.jpeg',
    '/images/suite/jacuzzi.jpeg',
    '/images/suite/cocina.jpeg',
  ],
}

function RoomGallery({ tipo }: { tipo: string }) {
  const [foto, setFoto] = useState(0)
  const fotos = tipoFotos[tipo] || []
  if (!fotos.length) return null
  return (
    <div className="rounded-xl overflow-hidden mb-4">
      <div className="relative h-52 sm:h-64 w-full">
        <Image
          key={fotos[foto]}
          src={fotos[foto]}
          alt={tipoLabel[tipo]}
          fill
          className="object-cover transition-opacity duration-300"
          sizes="(max-width: 768px) 100vw, 600px"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/30 to-transparent" />
        <span className="absolute bottom-3 left-3 text-white text-xs font-semibold bg-black/40 backdrop-blur-sm px-2 py-1 rounded-full">
          {foto + 1} / {fotos.length}
        </span>
      </div>
      <div className="flex gap-1.5 p-2 bg-gray-50 overflow-x-auto">
        {fotos.map((src, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setFoto(i)}
            className={`shrink-0 relative w-14 h-10 rounded-lg overflow-hidden transition-all ${
              i === foto ? 'ring-2 ring-[#c9a84c] opacity-100' : 'opacity-60 hover:opacity-90'
            }`}
          >
            <Image src={src} alt="" fill className="object-cover" sizes="56px" />
          </button>
        ))}
      </div>
    </div>
  )
}

function ReservarForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const tipoInicial = searchParams.get('tipo') || ''

  const [habitaciones, setHabitaciones] = useState<any[]>([])
  const [tipoSeleccionado, setTipoSeleccionado] = useState(
    ['doble', 'suite'].includes(tipoInicial) ? tipoInicial : ''
  )
  const [form, setForm] = useState({
    nombre: '',
    documento_identidad: '',
    contacto: '',
    email: '',
    habitacion_id: '',
    fecha_ingreso: '',
    fecha_salida: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [noches, setNoches] = useState(0)
  const [precioNoche, setPrecioNoche] = useState(0)

  useEffect(() => {
    fetch('/api/reservas/publica')
      .then((r) => r.json())
      .then((data) => setHabitaciones(Array.isArray(data) ? data : []))
      .catch(() => setHabitaciones([]))
  }, [])

  const habitacionesFiltradas = tipoSeleccionado
    ? habitaciones.filter((h) => h.tipo === tipoSeleccionado)
    : habitaciones

  useEffect(() => {
    if (form.fecha_ingreso && form.fecha_salida) {
      const ingreso = new Date(form.fecha_ingreso)
      const salida = new Date(form.fecha_salida)
      const diff = Math.ceil((salida.getTime() - ingreso.getTime()) / (1000 * 60 * 60 * 24))
      setNoches(diff > 0 ? diff : 0)
    } else {
      setNoches(0)
    }
    const hab = habitaciones.find((h) => h._id === form.habitacion_id)
    setPrecioNoche(hab?.precio_por_noche || 0)
  }, [form.fecha_ingreso, form.fecha_salida, form.habitacion_id, habitaciones])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!form.fecha_ingreso || !form.fecha_salida) {
      setError('Selecciona las fechas de check-in y check-out')
      return
    }
    if (noches <= 0) {
      setError('La fecha de salida debe ser posterior al ingreso')
      return
    }
    setLoading(true)
    const res = await fetch('/api/reservas/publica', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error || 'Error al procesar la reserva')
    } else {
      router.push(
        `/reservar/confirmacion?id=${data.reserva_id}&nombre=${encodeURIComponent(data.confirmacion.nombre)}&hab=${encodeURIComponent(data.confirmacion.habitacion)}&ingreso=${encodeURIComponent(data.confirmacion.fecha_ingreso)}&salida=${encodeURIComponent(data.confirmacion.fecha_salida)}&noches=${data.confirmacion.noches}&total=${data.confirmacion.total}`
      )
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen" style={{ background: '#f8f7f4' }}>

      {/* Header */}
      <header className="bg-[#0d1f2d] border-b border-[#c9a84c]/20">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-linear-to-br from-[#c9a84c] to-[#a8873a] flex items-center justify-center shrink-0">
              <span>🌴</span>
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-none">DA GRAND</p>
              <p className="text-[#c9a84c] text-[10px] uppercase tracking-widest">Aparta Hotel · Las Galeras</p>
            </div>
          </Link>
          <Link href="/" className="text-gray-400 hover:text-white text-sm transition-colors">← Volver</Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8 md:py-12">
        <div className="text-center mb-8">
          <p className="text-[#c9a84c] text-xs uppercase tracking-widest font-medium mb-2">Reservas Online</p>
          <h1 className="text-3xl md:text-4xl font-bold text-[#0d1f2d]">Reserva tu habitación</h1>
          <p className="text-gray-500 mt-2 text-sm">Completa el formulario y confirma tu estadía directamente con nosotros</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">

          {/* Form */}
          <form onSubmit={handleSubmit} className="md:col-span-2 space-y-5">

            {/* Step 1: Personal data */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 md:p-6">
              <h2 className="font-bold text-[#0d1f2d] mb-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#0d1f2d] text-white text-xs flex items-center justify-center font-bold">1</span>
                Tus datos
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Nombre completo</label>
                  <input required value={form.nombre} placeholder="Ej. Juan García"
                    onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                    className="border border-gray-200 rounded-xl px-4 py-3 text-sm w-full focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/40 focus:border-[#c9a84c]" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Documento / Pasaporte</label>
                  <input required value={form.documento_identidad} placeholder="Ej. 001-1234567-8"
                    onChange={(e) => setForm({ ...form, documento_identidad: e.target.value })}
                    className="border border-gray-200 rounded-xl px-4 py-3 text-sm w-full focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/40 focus:border-[#c9a84c]" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Teléfono / WhatsApp</label>
                  <input required value={form.contacto} placeholder="Ej. 829-555-1234"
                    onChange={(e) => setForm({ ...form, contacto: e.target.value })}
                    className="border border-gray-200 rounded-xl px-4 py-3 text-sm w-full focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/40 focus:border-[#c9a84c]" />
                </div>
                <div className="sm:col-span-2 flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Correo electrónico <span className="text-gray-400 font-normal normal-case">(opcional)</span>
                  </label>
                  <input type="email" value={form.email} placeholder="Ej. juan@correo.com"
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="border border-gray-200 rounded-xl px-4 py-3 text-sm w-full focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/40 focus:border-[#c9a84c]" />
                </div>
              </div>
            </div>

            {/* Step 2: Room type */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 md:p-6">
              <h2 className="font-bold text-[#0d1f2d] mb-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#0d1f2d] text-white text-xs flex items-center justify-center font-bold">2</span>
                Tipo de habitación
              </h2>
              <div className="grid grid-cols-2 gap-3 mb-4">
                {(['doble', 'suite'] as const).map((tipo) => (
                  <button key={tipo} type="button"
                    onClick={() => { setTipoSeleccionado(tipo); setForm({ ...form, habitacion_id: '', fecha_ingreso: '', fecha_salida: '' }) }}
                    className={`border-2 rounded-xl p-4 text-center transition-all ${
                      tipoSeleccionado === tipo
                        ? 'border-[#c9a84c] bg-[#c9a84c]/5'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}>
                    <span className="text-3xl block mb-1.5">{tipoIcon[tipo]}</span>
                    <p className="text-xs font-semibold text-[#0d1f2d] leading-tight">{tipoLabel[tipo]}</p>
                  </button>
                ))}
              </div>

              {tipoSeleccionado && <RoomGallery tipo={tipoSeleccionado} />}

              {tipoSeleccionado && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Habitación disponible</label>
                  <select required value={form.habitacion_id}
                    onChange={(e) => setForm({ ...form, habitacion_id: e.target.value, fecha_ingreso: '', fecha_salida: '' })}
                    className="border border-gray-200 rounded-xl px-4 py-3 text-sm w-full focus:outline-none focus:ring-2 focus:ring-[#c9a84c]/40 focus:border-[#c9a84c]">
                    <option value="">Seleccionar habitación...</option>
                    {habitacionesFiltradas.map((h) => (
                      <option key={h._id} value={h._id}>
                        Habitación #{h.numero} — ${h.precio_por_noche}/noche
                      </option>
                    ))}
                  </select>
                  {habitacionesFiltradas.length === 0 && (
                    <p className="text-sm text-red-500 mt-1">No hay habitaciones de este tipo disponibles.</p>
                  )}
                </div>
              )}
            </div>

            {/* Step 3: Dates — calendar picker */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 md:p-6">
              <h2 className="font-bold text-[#0d1f2d] mb-1 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#0d1f2d] text-white text-xs flex items-center justify-center font-bold">3</span>
                Fechas de estadía
              </h2>
              {!form.habitacion_id ? (
                <p className="text-sm text-gray-400 mt-3">Selecciona una habitación primero para ver la disponibilidad.</p>
              ) : (
                <>
                  <p className="text-xs text-gray-400 mb-4 mt-1">
                    Haz clic en el check-in y luego en el check-out.
                    <span className="ml-2 inline-flex items-center gap-1">
                      <span className="w-3 h-3 rounded-sm bg-red-100 border border-red-200 inline-block" />
                      <span>Fechas ocupadas</span>
                    </span>
                  </p>
                  <DateRangePicker
                    habitacionId={form.habitacion_id}
                    value={{ from: form.fecha_ingreso, to: form.fecha_salida }}
                    onChange={({ from, to }) => setForm({ ...form, fecha_ingreso: from, fecha_salida: to })}
                  />
                  {form.fecha_ingreso && (
                    <div className="mt-4 flex gap-4 text-sm">
                      <div className="flex-1 bg-[#f8f7f4] rounded-xl px-4 py-3">
                        <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-0.5">Check-in</p>
                        <p className="font-bold text-[#0d1f2d]">
                          {new Date(form.fecha_ingreso + 'T12:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                      {form.fecha_salida && (
                        <div className="flex-1 bg-[#f8f7f4] rounded-xl px-4 py-3">
                          <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-0.5">Check-out</p>
                          <p className="font-bold text-[#0d1f2d]">
                            {new Date(form.fecha_salida + 'T12:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600">{error}</div>
            )}

            <button type="submit"
              disabled={loading || !form.habitacion_id || !form.fecha_ingreso || !form.fecha_salida}
              className="w-full bg-[#0d1f2d] text-white py-4 rounded-2xl text-base font-bold hover:bg-[#c9a84c] transition-colors disabled:opacity-40 shadow-lg">
              {loading ? 'Procesando reserva...' : 'Confirmar reserva'}
            </button>
          </form>

          {/* Summary sidebar */}
          <div className="space-y-4">
            <div className="bg-[#0d1f2d] rounded-2xl p-5 sticky top-6">
              <p className="text-[#c9a84c] text-xs uppercase tracking-widest font-medium mb-4">Resumen</p>

              {form.habitacion_id ? (
                <>
                  {(() => {
                    const hab = habitaciones.find((h) => h._id === form.habitacion_id)
                    const info = hab ? tipoInfo[hab.tipo] : null
                    const heroFoto = hab ? (tipoFotos[hab.tipo]?.[0] ?? null) : null
                    return info ? (
                      <div className="mb-4 pb-4 border-b border-white/10">
                        {heroFoto && (
                          <div className="relative w-full h-28 rounded-xl overflow-hidden mb-3">
                            <Image src={heroFoto} alt={info.titulo} fill className="object-cover" sizes="240px" />
                          </div>
                        )}
                        <p className="text-white font-semibold text-sm">{info.titulo}</p>
                        <p className="text-gray-400 text-xs mt-0.5">Habitación #{hab.numero}</p>
                      </div>
                    ) : null
                  })()}
                </>
              ) : tipoSeleccionado ? (
                <div className="mb-4 pb-4 border-b border-white/10">
                  {tipoFotos[tipoSeleccionado]?.[0] && (
                    <div className="relative w-full h-28 rounded-xl overflow-hidden mb-3 opacity-60">
                      <Image src={tipoFotos[tipoSeleccionado][0]} alt="" fill className="object-cover" sizes="240px" />
                    </div>
                  )}
                  <p className="text-gray-400 text-sm">{tipoLabel[tipoSeleccionado]}</p>
                  <p className="text-gray-500 text-xs">Selecciona una habitación</p>
                </div>
              ) : (
                <div className="mb-4 pb-4 border-b border-white/10">
                  <p className="text-gray-400 text-sm">Selecciona una habitación</p>
                </div>
              )}

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Precio/noche</span>
                  <span className="text-white">{precioNoche > 0 ? `$${precioNoche}` : '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Noches</span>
                  <span className="text-white">{noches > 0 ? noches : '—'}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-white/10 mt-3">
                  <span className="text-white font-semibold">Total</span>
                  <span className="text-[#c9a84c] font-bold text-lg">
                    {noches > 0 && precioNoche > 0 ? `$${(noches * precioNoche).toFixed(2)}` : '—'}
                  </span>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-white/10 space-y-2">
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <span>✓</span><span>Sin cargos ocultos</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <span>✓</span><span>Confirmación inmediata</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <span>✓</span><span>Pago al llegar al hotel</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ReservarPage() {
  return (
    <Suspense>
      <ReservarForm />
    </Suspense>
  )
}
