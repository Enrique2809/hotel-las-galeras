import { NextRequest } from 'next/server'
import connectDB from '@/lib/mongodb'
import Reserva from '@/models/Reserva'
import Habitacion from '@/models/Habitacion'
import { handle } from '@/lib/api-handler'
import { requireSession } from '@/lib/auth-guard'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export async function GET(req: NextRequest) {
  return handle(async () => {
    const user = await requireSession()
    const esAdmin = user.rol === 'admin'
    await connectDB()

    const { searchParams } = new URL(req.url)

    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0)
    const manana = new Date(hoy)
    manana.setDate(manana.getDate() + 1)

    const desdeParam = searchParams.get('desde')
    const hastaParam = searchParams.get('hasta')

    const desde = desdeParam && DATE_RE.test(desdeParam) ? new Date(desdeParam + 'T00:00:00') : hoy
    const hasta = hastaParam && DATE_RE.test(hastaParam) ? new Date(hastaParam + 'T23:59:59') : manana

    const [totalHabitaciones, habitacionesOcupadas, reservasCompletadas, reservasActivas] = await Promise.all([
      Habitacion.countDocuments(),
      Habitacion.countDocuments({ esta_disponible: false }),
      esAdmin
        ? Reserva.find({
            estado: 'completada',
            $or: [
              { fecha_checkout: { $gte: desde, $lte: hasta } },
              { fecha_checkout: { $exists: false }, fecha_salida: { $gte: desde, $lte: hasta } },
            ],
          })
            .populate('huesped')
            .populate('habitacion')
            .sort({ fecha_checkout: -1 })
        : Promise.resolve([]),
      Reserva.find({ estado: { $in: ['activa', 'pendiente'] } })
        .populate('huesped')
        .populate('habitacion')
        .sort({ fecha_ingreso: 1 }),
    ])

    const totalGanancias = esAdmin ? reservasCompletadas.reduce((acc, r) => acc + r.total, 0) : 0

    return {
      totalHabitaciones,
      habitacionesOcupadas,
      habitacionesLibres: totalHabitaciones - habitacionesOcupadas,
      totalGanancias,
      totalCheckouts: reservasCompletadas.length,
      reservasCompletadas,
      reservasActivas,
      desde: desde.toISOString(),
      hasta: hasta.toISOString(),
      esAdmin,
    }
  })
}
