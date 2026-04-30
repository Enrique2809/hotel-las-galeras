'use client'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Suspense } from 'react'

function Confirmacion() {
  const p = useSearchParams()
  const nombre = p.get('nombre') || ''
  const hab = p.get('hab') || ''
  const ingreso = p.get('ingreso') || ''
  const salida = p.get('salida') || ''
  const noches = p.get('noches') || ''
  const total = p.get('total') || ''
  const id = p.get('id') || ''

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12" style={{ background: '#f8f7f4' }}>
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 md:p-12 max-w-lg w-full text-center">

        {/* Icono éxito */}
        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-5">
          <span className="text-3xl">✓</span>
        </div>

        <h1 className="text-2xl md:text-3xl font-bold text-[#0d1f2d] mb-2">¡Reserva confirmada!</h1>
        <p className="text-gray-500 text-sm mb-6">Tu habitación está reservada. Te esperamos en Las Galeras, Samaná.</p>

        {/* Detalles */}
        <div className="bg-[#0d1f2d] rounded-2xl p-6 text-left mb-6">
          <p className="text-[#c9a84c] text-xs uppercase tracking-widest font-medium mb-4">Detalles de tu reserva</p>
          <div className="space-y-3">
            {[
              { label: 'Huésped', value: nombre },
              { label: 'Habitación', value: hab },
              { label: 'Check-in', value: ingreso },
              { label: 'Check-out', value: salida },
              { label: 'Noches', value: `${noches} noche${Number(noches) !== 1 ? 's' : ''}` },
              { label: 'Total', value: `$${Number(total).toFixed(2)}`, gold: true },
            ].map((item) => (
              <div key={item.label} className="flex justify-between items-center">
                <span className="text-gray-400 text-sm">{item.label}</span>
                <span className={`text-sm font-semibold ${item.gold ? 'text-[#c9a84c] text-base' : 'text-white'}`}>{item.value}</span>
              </div>
            ))}
          </div>
          {id && (
            <div className="mt-4 pt-4 border-t border-white/10">
              <p className="text-gray-500 text-xs text-center">N° de reserva: <span className="text-gray-300 font-mono">{id.slice(-8).toUpperCase()}</span></p>
            </div>
          )}
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-700 mb-6 text-left">
          <strong>Nota:</strong> El pago se realiza directamente en el hotel al momento del check-in. Por favor presenta tu documento de identidad al llegar.
        </div>

        <Link href="/"
          className="block w-full bg-[#0d1f2d] text-white py-3 rounded-xl font-semibold hover:bg-[#c9a84c] transition-colors">
          Volver al inicio
        </Link>
      </div>
    </div>
  )
}

export default function ConfirmacionPage() {
  return (
    <Suspense>
      <Confirmacion />
    </Suspense>
  )
}
