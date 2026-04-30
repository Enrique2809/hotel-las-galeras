/**
 * One-time seed for initial rooms.
 * Usage: MONGODB_URI="mongodb+srv://..." npx tsx scripts/seed.ts
 */
import mongoose from 'mongoose'

const uri = process.env.MONGODB_URI
if (!uri) {
  console.error('Falta MONGODB_URI')
  process.exit(1)
}

const HabitacionSchema = new mongoose.Schema({
  numero: { type: Number, required: true, unique: true },
  tipo: { type: String, enum: ['simple', 'doble', 'suite'], required: true },
  precio_por_noche: { type: Number, required: true },
  esta_disponible: { type: Boolean, default: true },
})
const Habitacion = mongoose.models.Habitacion || mongoose.model('Habitacion', HabitacionSchema)

const habitaciones = [
  { numero: 101, tipo: 'doble', precio_por_noche: 75, esta_disponible: true },
  { numero: 102, tipo: 'doble', precio_por_noche: 75, esta_disponible: true },
  { numero: 103, tipo: 'doble', precio_por_noche: 75, esta_disponible: true },
  { numero: 201, tipo: 'suite', precio_por_noche: 150, esta_disponible: true },
  { numero: 202, tipo: 'suite', precio_por_noche: 150, esta_disponible: true },
]

async function main() {
  await mongoose.connect(uri!)
  console.log('Conectado a Mongo')

  for (const h of habitaciones) {
    const existing = await Habitacion.findOne({ numero: h.numero })
    if (existing) {
      console.log(`✓ Habitación #${h.numero} ya existe, omitida`)
      continue
    }
    await Habitacion.create(h)
    console.log(`+ Creada habitación #${h.numero} (${h.tipo})`)
  }

  await mongoose.disconnect()
  console.log('Seed completado')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
