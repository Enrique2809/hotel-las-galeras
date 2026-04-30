import mongoose, { Schema, Document, Types } from 'mongoose'

export interface IReserva extends Document {
  huesped: Types.ObjectId
  habitacion: Types.ObjectId
  fecha_ingreso: Date
  fecha_salida: Date
  fecha_checkout?: Date
  estado: 'pendiente' | 'activa' | 'completada' | 'cancelada'
  consumos_extra: { descripcion: string; precio: number }[]
  total: number
}

const ReservaSchema = new Schema<IReserva>({
  huesped: { type: Schema.Types.ObjectId, ref: 'Huesped', required: true },
  habitacion: { type: Schema.Types.ObjectId, ref: 'Habitacion', required: true },
  fecha_ingreso: { type: Date, required: true },
  fecha_salida: { type: Date, required: true },
  fecha_checkout: { type: Date },
  estado: { type: String, enum: ['pendiente', 'activa', 'completada', 'cancelada'], default: 'pendiente' },
  consumos_extra: [
    {
      descripcion: { type: String, required: true },
      precio: { type: Number, required: true },
    },
  ],
  total: { type: Number, default: 0 },
})

export default mongoose.models.Reserva || mongoose.model<IReserva>('Reserva', ReservaSchema)
