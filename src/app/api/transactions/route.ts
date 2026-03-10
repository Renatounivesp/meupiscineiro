import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(req: Request) {
    try {
        const { type, amount, customerId, shopId, reason } = await req.json();

        // 1. Transaction creation within a Prisma transaction
        const result = await prisma.$transaction(async (tx) => {
            const transaction = await tx.transaction.create({
                data: { type, amount, customerId, shopId, reason }
            });

            // 2. Update customer balance
            const adjustment = type === 'EARN' ? amount : -amount;
            const customer = await tx.customer.update({
                where: { id: customerId },
                data: {
                    points: { increment: adjustment }
                }
            });

            return { transaction, customer };
        });

        return NextResponse.json(result);
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Falha na transação' }, { status: 500 });
    }
}
