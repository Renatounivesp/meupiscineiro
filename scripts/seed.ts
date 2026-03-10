import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
    // Create an Admin
    await prisma.admin.upsert({
        where: { email: 'admin@fideliza.com' },
        update: {},
        create: {
            email: 'admin@fideliza.com',
            password: 'adminpassword123',
        },
    })

    // Create a Shop
    const shop = await prisma.shop.upsert({
        where: { slug: 'padaria-central' },
        update: {},
        create: {
            name: 'Padaria Central',
            slug: 'padaria-central',
            email: 'contato@padaria.com',
            password: 'shoppassword123',
            primaryColor: '#6366f1',
            secondaryColor: '#ec4899',
        },
    })

    // Create some Rewards
    await prisma.reward.create({
        data: {
            name: 'Café Grátis',
            description: 'Um café espresso quentinho',
            pointCost: 100,
            shopId: shop.id,
        },
    })

    // Create a Customer
    await prisma.customer.create({
        data: {
            name: 'João Silva',
            identifier: '11988887777',
            points: 450,
            shopId: shop.id,
        },
    })

    console.log('Seed completo.')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
