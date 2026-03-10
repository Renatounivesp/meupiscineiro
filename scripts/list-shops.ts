
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    const shops = await prisma.shop.findMany({
        select: {
            name: true,
            slug: true
        }
    })
    console.log(JSON.stringify(shops, null, 2))
}

main()
    .catch((e) => {
        throw e
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
