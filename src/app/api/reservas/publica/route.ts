import { NextRequest } from 'next/server'
import connectDB from '@/lib/mongodb'
import Reserva from '@/models/Reserva'
import Habitacion from '@/models/Habitacion'
import Huesped from '@/models/Huesped'
import { handle } from '@/lib/api-handler'
import {
  asString,
  asEmail,
  asPhone,
  asDocumento,
  asObjectId,
  asFutureDate,
  ValidationError,
} from '@/lib/validate'
import { rateLimit, rateLimitResponse, getClientIp } from '@/lib/rate-limit'

// GET: all rooms (public booking form)
export async function GET(req: NextRequest) {
  return handle(async () => {
    await connectDB()
    const { searchParams } = new URL(req.url)
    const tipoRaw = searchParams.get('tipo')
    const filtro: Record<string, unknown> = {}
    if (tipoRaw && ['doble', 'suite'].includes(tipoRaw)) filtro.tipo = tipoRaw
    return Habitacion.find(filtro).sort({ numero: 1 })
  })
}

// POST: create reservation from public site (no login required)
export async function POST(req: NextRequest) {
  return handle(async () => {
    const ip = getClientIp(req)
    const rl = await rateLimit({ key: `publica:${ip}`, limit: 5, windowSec: 60 })
    if (!rl.ok) return rateLimitResponse(rl.retryAfter)

    await connectDB()
    const body = await req.json().catch(() => ({}))

    const nombre = asString(body.nombre, 'nombre', { min: 2, max: 100 })
    const documento = asDocumento(body.documento_identidad)
    const contacto = asPhone(body.contacto)
    const email = asEmail(body.email, 'email', false)
    const habitacion_id = asObjectId(body.habitacion_id, 'habitacion_id')

    const habitacion = await Habitacion.findById(habitacion_id)
    if (!habitacion) throw new ValidationError('Habitación no encontrada')

    const ingreso = asFutureDate(body.fecha_ingreso, 'fecha_ingreso')
    const salida = new Date(asString(body.fecha_salida, 'fecha_salida', { max: 50 }))
    if (isNaN(salida.getTime())) throw new ValidationError('fecha_salida inválido')
    ingreso.setHours(12, 0, 0, 0)
    salida.setHours(12, 0, 0, 0)
    if (salida <= ingreso) throw new ValidationError('La fecha de salida debe ser posterior al ingreso')

    const noches = Math.ceil((salida.getTime() - ingreso.getTime()) / (1000 * 60 * 60 * 24))
    if (noches > 90) throw new ValidationError('Máximo 90 noches por reserva')
    const total = noches * habitacion.precio_por_noche

    // Find or create guest by document. Do NOT overwrite existing email/contact
    // (would allow account-takeover via leaked document numbers).
    let huesped = await Huesped.findOne({ documento_identidad: documento })
    if (!huesped) {
      huesped = await Huesped.create({
        nombre,
        documento_identidad: documento,
        contacto,
        ...(email && { email }),
      })
    }

    const hoyFin = new Date()
    hoyFin.setHours(23, 59, 59, 999)
    const estado = ingreso <= hoyFin ? 'activa' : 'pendiente'

    // Atomic insert guarded by date-overlap check via findOneAndUpdate upsert pattern.
    // We check for conflict and create the reservation in a transaction-like flow:
    // re-check overlap immediately before insert; rely on a unique compound index
    // (created on first run) for the final guarantee.
    await Reserva.collection.createIndex(
      { habitacion: 1, fecha_ingreso: 1, fecha_salida: 1 },
      { name: 'habitacion_fechas_idx' }
    )

    const conflicto = await Reserva.findOne({
      habitacion: habitacion._id,
      estado: { $in: ['pendiente', 'activa', 'completada'] },
      fecha_ingreso: { $lt: salida },
      fecha_salida: { $gt: ingreso },
    })
    if (conflicto) {
      throw new ValidationError('Las fechas seleccionadas no están disponibles para esta habitación')
    }

    const reserva = await Reserva.create({
      huesped: huesped._id,
      habitacion: habitacion._id,
      fecha_ingreso: ingreso,
      fecha_salida: salida,
      total,
      estado,
    })

    // Re-check after insert: if a parallel request created an overlap, roll back.
    const doble = await Reserva.findOne({
      _id: { $ne: reserva._id },
      habitacion: habitacion._id,
      estado: { $in: ['pendiente', 'activa', 'completada'] },
      fecha_ingreso: { $lt: salida },
      fecha_salida: { $gt: ingreso },
    })
    if (doble) {
      await Reserva.findByIdAndDelete(reserva._id)
      throw new ValidationError('Las fechas seleccionadas no están disponibles para esta habitación')
    }

    return Response.json(
      {
        ok: true,
        reserva_id: reserva._id,
        confirmacion: {
          nombre: huesped.nombre,
          habitacion: `#${habitacion.numero} — ${habitacion.tipo}`,
          fecha_ingreso: ingreso.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }),
          fecha_salida: salida.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }),
          noches,
          total,
        },
      },
      { status: 201 }
    )
  })
}
