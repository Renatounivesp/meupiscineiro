import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
    try {
        const customers = await prisma.customer.findMany({
            include: { shop: true }
        });
        return NextResponse.json(customers);
    } catch (error) {
        return NextResponse.json({ error: 'Falha ao buscar clientes' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const { name, identifier, shopId } = await req.json();
        const customer = await prisma.customer.create({
            data: { name, identifier, shopId }
        });
        return NextResponse.json(customer);
    } catch (error) {
        return NextResponse.json({ error: 'Falha ao criar cliente' }, { status: 500 });
    }
}
