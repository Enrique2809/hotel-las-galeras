import { NextRequest } from 'next/server'
import connectDB from '@/lib/mongodb'
import Reserva from '@/models/Reserva'
import Habitacion from '@/models/Habitacion'
import { handle } from '@/lib/api-handler'
import { requireSession } from '@/lib/auth-guard'
import { asObjectId, asString, ValidationError } from '@/lib/validate'

export async function GET() {
  return handle(async () => {
    await requireSession()
    await connectDB()

    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0)
    await Reserva.updateMany(
      { estado: 'pendiente', fecha_ingreso: { $lte: hoy } },
      { $set: { estado: 'activa' } }
    )

    return Reserva.find()
      .populate('huesped')
      .populate('habitacion')
      .sort({ fecha_ingreso: -1 })
  })
}

export async function POST(req: NextRequest) {
  return handle(async () => {
    await requireSession()
    await connectDB()
    const body = await req.json().catch(() => ({}))

    const huesped = asObjectId(body.huesped, 'huesped')
    const habitacion_id = asObjectId(body.habitacion, 'habitacion')
    const fecha_ingreso = asString(body.fecha_ingreso, 'fecha_ingreso', { max: 50 })
    const fecha_salida = asString(body.fecha_salida, 'fecha_salida', { max: 50 })

    const ingreso = new Date(fecha_ingreso)
    const salida = new Date(fecha_salida)
    if (isNaN(ingreso.getTime()) || isNaN(salida.getTime())) {
      throw new ValidationError('Fechas inválidas')
    }
    if (salida <= ingreso) throw new ValidationError('La fecha de salida debe ser posterior al ingreso')

    const noches = Math.ceil((salida.getTime() - ingreso.getTime()) / (1000 * 60 * 60 * 24))
    if (noches > 90) throw new ValidationError('Máximo 90 noches por reserva')

    const hab = await Habitacion.findById(habitacion_id)
    if (!hab) throw new ValidationError('Habitación no encontrada')

    const conflicto = await Reserva.findOne({
      habitacion: habitacion_id,
      estado: { $in: ['pendiente', 'activa', 'completada'] },
      fecha_ingreso: { $lt: salida },
      fecha_salida: { $gt: ingreso },
    })
    if (conflicto) throw new ValidationError('Las fechas no están disponibles para esta habitación')

    const total = noches * hab.precio_por_noche
    const hoyFin = new Date()
    hoyFin.setHours(23, 59, 59, 999)
    const estado = ingreso <= hoyFin ? 'activa' : 'pendiente'

    const reserva = await Reserva.create({
      huesped,
      habitacion: habitacion_id,
      fecha_ingreso: ingreso,
      fecha_salida: salida,
      total,
      estado,
    })

    if (estado === 'activa') {
      await Habitacion.findByIdAndUpdate(habitacion_id, { esta_disponible: false })
    }

    return Response.json(reserva, { status: 201 })
  })
}
