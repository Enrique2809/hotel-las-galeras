import { NextRequest } from 'next/server'
import connectDB from '@/lib/mongodb'
import Reserva from '@/models/Reserva'
import { handle } from '@/lib/api-handler'
import { asObjectId } from '@/lib/validate'

// GET: returns booked date ranges for a specific room
export async function GET(req: NextRequest) {
  return handle(async () => {
    await connectDB()
    const { searchParams } = new URL(req.url)
    const habitacion_id = asObjectId(searchParams.get('habitacion_id'), 'habitacion_id')

    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0)

    const reservas = await Reserva.find({
      habitacion: habitacion_id,
      estado: { $in: ['pendiente', 'activa', 'completada'] },
      fecha_salida: { $gte: hoy },
    }).select('fecha_ingreso fecha_salida')

    return reservas.map((r) => ({
      from: r.fecha_ingreso.toISOString().split('T')[0],
      to: r.fecha_salida.toISOString().split('T')[0],
    }))
  })
}
