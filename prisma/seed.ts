import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create users
  const adminPassword = await bcrypt.hash('admin123', 10)
  const userPassword = await bcrypt.hash('user123', 10)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@transport.com' },
    update: {},
    create: {
      name: 'Administrador',
      email: 'admin@transport.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  })

  const manager = await prisma.user.upsert({
    where: { email: 'gerente@transport.com' },
    update: {},
    create: {
      name: 'Carlos Gerente',
      email: 'gerente@transport.com',
      password: userPassword,
      role: 'MANAGER',
    },
  })

  await prisma.user.upsert({
    where: { email: 'operador@transport.com' },
    update: {},
    create: {
      name: 'María Operadora',
      email: 'operador@transport.com',
      password: userPassword,
      role: 'DATA_ENTRY',
    },
  })

  await prisma.user.upsert({
    where: { email: 'vista@transport.com' },
    update: {},
    create: {
      name: 'Juan Solo-Vista',
      email: 'vista@transport.com',
      password: userPassword,
      role: 'VIEW_ONLY',
    },
  })

  await prisma.user.upsert({
    where: { email: 'usuario@transport.com' },
    update: {},
    create: {
      name: 'Ana Usuario',
      email: 'usuario@transport.com',
      password: userPassword,
      role: 'USER',
    },
  })

  console.log('✅ Users created')

  // Create drivers
  const driver1 = await prisma.driver.upsert({
    where: { license: 'LIC-001-CR' },
    update: {},
    create: {
      name: 'Roberto Jiménez',
      license: 'LIC-001-CR',
      phone: '+506 8888-1111',
      email: 'rjimenez@transport.com',
      status: 'AVAILABLE',
    },
  })

  const driver2 = await prisma.driver.upsert({
    where: { license: 'LIC-002-CR' },
    update: {},
    create: {
      name: 'Luis Mora',
      license: 'LIC-002-CR',
      phone: '+506 8888-2222',
      email: 'lmora@transport.com',
      status: 'ON_ROUTE',
    },
  })

  const driver3 = await prisma.driver.upsert({
    where: { license: 'LIC-003-CR' },
    update: {},
    create: {
      name: 'Andrea Solís',
      license: 'LIC-003-CR',
      phone: '+506 8888-3333',
      status: 'AVAILABLE',
    },
  })

  console.log('✅ Drivers created')

  // Create vehicles
  const truck1 = await prisma.vehicle.upsert({
    where: { plate: 'A-12345' },
    update: {},
    create: {
      plate: 'A-12345',
      make: 'Mercedes-Benz',
      model: 'Actros 2651',
      year: 2021,
      type: 'TRUCK',
      status: 'AVAILABLE',
      mileage: 45000,
      fuelType: 'Diesel',
      capacity: 24000,
      driverId: driver1.id,
    },
  })

  const truck2 = await prisma.vehicle.upsert({
    where: { plate: 'B-67890' },
    update: {},
    create: {
      plate: 'B-67890',
      make: 'Volvo',
      model: 'FH16 750',
      year: 2022,
      type: 'TRUCK',
      status: 'IN_TRANSIT',
      mileage: 32000,
      fuelType: 'Diesel',
      capacity: 26000,
      driverId: driver2.id,
    },
  })

  const van1 = await prisma.vehicle.upsert({
    where: { plate: 'C-11111' },
    update: {},
    create: {
      plate: 'C-11111',
      make: 'Mercedes-Benz',
      model: 'Sprinter 519',
      year: 2023,
      type: 'VAN',
      status: 'AVAILABLE',
      mileage: 18000,
      fuelType: 'Diesel',
      capacity: 5000,
      driverId: driver3.id,
    },
  })

  await prisma.vehicle.upsert({
    where: { plate: 'D-22222' },
    update: {},
    create: {
      plate: 'D-22222',
      make: 'Hino',
      model: '300 Series',
      year: 2020,
      type: 'TRUCK',
      status: 'MAINTENANCE',
      mileage: 78000,
      fuelType: 'Diesel',
      capacity: 8000,
    },
  })

  console.log('✅ Vehicles created')

  // Create inventory items
  const inventoryData = [
    { name: 'Aceite Motor 15W-40', sku: 'INV-001', category: 'Lubricantes', quantity: 48, minStock: 20, unit: 'Litros', cost: 8500, location: 'Bodega A-1' },
    { name: 'Filtro de Aire Camión', sku: 'INV-002', category: 'Repuestos', quantity: 15, minStock: 10, unit: 'Unidades', cost: 12000, location: 'Bodega B-2' },
    { name: 'Llanta 11R22.5', sku: 'INV-003', category: 'Llantas', quantity: 24, minStock: 8, unit: 'Unidades', cost: 85000, location: 'Patio' },
    { name: 'Pastillas de Freno', sku: 'INV-004', category: 'Frenos', quantity: 6, minStock: 12, unit: 'Juegos', cost: 35000, location: 'Bodega B-3', status: 'ACTIVE' },
    { name: 'Faja Alternador', sku: 'INV-005', category: 'Repuestos', quantity: 8, minStock: 5, unit: 'Unidades', cost: 4500, location: 'Bodega C-1' },
    { name: 'Diesel Combustible', sku: 'INV-006', category: 'Combustible', quantity: 2500, minStock: 1000, unit: 'Litros', cost: 850, location: 'Cisterna' },
    { name: 'Grasa Industrial', sku: 'INV-007', category: 'Lubricantes', quantity: 12, minStock: 5, unit: 'Kg', cost: 6200, location: 'Bodega A-1' },
    { name: 'Batería 12V 200Ah', sku: 'INV-008', category: 'Electrico', quantity: 4, minStock: 4, unit: 'Unidades', cost: 95000, location: 'Bodega D-1' },
    { name: 'Cinta Reflectiva Roja', sku: 'INV-009', category: 'Seguridad', quantity: 50, minStock: 10, unit: 'Metros', cost: 800, location: 'Bodega E-1' },
    { name: 'Extintor 10 Kg', sku: 'INV-010', category: 'Seguridad', quantity: 8, minStock: 6, unit: 'Unidades', cost: 28000, location: 'Bodega E-1' },
    { name: 'Filtro Combustible', sku: 'INV-011', category: 'Repuestos', quantity: 3, minStock: 8, unit: 'Unidades', cost: 9500, location: 'Bodega B-2', status: 'ACTIVE' },
    { name: 'Coolant Refrigerante', sku: 'INV-012', category: 'Lubricantes', quantity: 35, minStock: 15, unit: 'Litros', cost: 3200, location: 'Bodega A-2' },
  ]

  for (const item of inventoryData) {
    await prisma.inventoryItem.upsert({
      where: { sku: item.sku },
      update: {},
      create: item,
    })
  }

  console.log('✅ Inventory created')

  // Create shipments
  const shipment1 = await prisma.shipment.upsert({
    where: { trackingNo: 'TRK-2024-001' },
    update: {},
    create: {
      trackingNo: 'TRK-2024-001',
      origin: 'San José, Costa Rica',
      destination: 'Liberia, Guanacaste',
      status: 'DELIVERED',
      weight: 12500,
      vehicleId: truck1.id,
      driverId: driver1.id,
      scheduledAt: new Date('2024-11-15'),
      departedAt: new Date('2024-11-15T08:00:00'),
      arrivedAt: new Date('2024-11-15T14:30:00'),
      notes: 'Entrega completada sin incidentes',
      items: {
        create: [
          { description: 'Cajas de electrodomésticos', quantity: 45, weight: 8000 },
          { description: 'Pallets de materiales', quantity: 12, weight: 4500 },
        ],
      },
    },
  })

  const shipment2 = await prisma.shipment.upsert({
    where: { trackingNo: 'TRK-2024-002' },
    update: {},
    create: {
      trackingNo: 'TRK-2024-002',
      origin: 'Limón, Costa Rica',
      destination: 'San José, Costa Rica',
      status: 'IN_TRANSIT',
      weight: 18200,
      vehicleId: truck2.id,
      driverId: driver2.id,
      scheduledAt: new Date(),
      departedAt: new Date(),
      notes: 'Carga de importación del puerto',
      items: {
        create: [
          { description: 'Contenedor de textiles', quantity: 1, weight: 18200 },
        ],
      },
    },
  })

  await prisma.shipment.upsert({
    where: { trackingNo: 'TRK-2024-003' },
    update: {},
    create: {
      trackingNo: 'TRK-2024-003',
      origin: 'San José, Costa Rica',
      destination: 'Ciudad Quesada, Alajuela',
      status: 'PENDING',
      weight: 4500,
      vehicleId: van1.id,
      driverId: driver3.id,
      scheduledAt: new Date(Date.now() + 86400000),
      notes: 'Requiere manejo cuidadoso',
      items: {
        create: [
          { description: 'Equipos médicos', quantity: 8, weight: 4500 },
        ],
      },
    },
  })

  await prisma.shipment.upsert({
    where: { trackingNo: 'TRK-2024-004' },
    update: {},
    create: {
      trackingNo: 'TRK-2024-004',
      origin: 'Alajuela, Costa Rica',
      destination: 'Pérez Zeledón',
      status: 'PENDING',
      weight: 9200,
      scheduledAt: new Date(Date.now() + 172800000),
      items: {
        create: [
          { description: 'Materiales de construcción', quantity: 30, weight: 9200 },
        ],
      },
    },
  })

  await prisma.shipment.upsert({
    where: { trackingNo: 'TRK-2024-005' },
    update: {},
    create: {
      trackingNo: 'TRK-2024-005',
      origin: 'San José, Costa Rica',
      destination: 'Puntarenas',
      status: 'CANCELLED',
      weight: 7800,
      scheduledAt: new Date('2024-11-10'),
      notes: 'Cancelado por cliente',
    },
  })

  await prisma.shipment.upsert({
    where: { trackingNo: 'TRK-2024-006' },
    update: {},
    create: {
      trackingNo: 'TRK-2024-006',
      origin: 'Cartago, Costa Rica',
      destination: 'Nicoya, Guanacaste',
      status: 'DELIVERED',
      weight: 5500,
      scheduledAt: new Date('2024-11-12'),
      departedAt: new Date('2024-11-12T07:00:00'),
      arrivedAt: new Date('2024-11-12T16:00:00'),
      items: {
        create: [
          { description: 'Productos agrícolas', quantity: 20, weight: 5500 },
        ],
      },
    },
  })

  console.log('✅ Shipments created')
  console.log('\n🎉 Database seeded successfully!')
  console.log('\n📋 Test accounts:')
  console.log('  Admin:      admin@transport.com / admin123')
  console.log('  Gerente:    gerente@transport.com / user123')
  console.log('  Operador:   operador@transport.com / user123')
  console.log('  Solo-Vista: vista@transport.com / user123')
  console.log('  Usuario:    usuario@transport.com / user123')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
