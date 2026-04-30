import mongoose, { Schema, Document } from 'mongoose'

export interface IHabitacion extends Document {
  numero: number
  tipo: 'simple' | 'doble' | 'suite'
  precio_por_noche: number
  esta_disponible: boolean
}

const HabitacionSchema = new Schema<IHabitacion>({
  numero: { type: Number, required: true, unique: true },
  tipo: { type: String, enum: ['simple', 'doble', 'suite'], required: true }, // 'simple' kept for backward compat
  precio_por_noche: { type: Number, required: true },
  esta_disponible: { type: Boolean, default: true },
})

export default mongoose.models.Habitacion || mongoose.model<IHabitacion>('Habitacion', HabitacionSchema)
