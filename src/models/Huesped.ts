import mongoose, { Schema, Document } from 'mongoose'

export interface IHuesped extends Document {
  nombre: string
  documento_identidad: string
  contacto: string
  email?: string
}

const HuespedSchema = new Schema<IHuesped>({
  nombre: { type: String, required: true },
  documento_identidad: { type: String, required: true, unique: true },
  contacto: { type: String, required: true },
  email: { type: String },
})

export default mongoose.models.Huesped || mongoose.model<IHuesped>('Huesped', HuespedSchema)
