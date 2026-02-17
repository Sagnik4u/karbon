import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    const password = await bcrypt.hash('password123', 10);

    const user = await prisma.user.upsert({
        where: { email: 'demo@example.com' },
        update: {},
        create: {
            email: 'demo@example.com',
            name: 'Demo User',
            password,
        },
    });

    const group = await prisma.group.create({
        data: {
            name: 'Weekend Trip',
            description: 'Expenses for the cabin trip',
            creatorId: user.id,
            participants: {
                create: [
                    { name: 'Demo User', userId: user.id },
                    { name: 'Alice' },
                    { name: 'Bob' },
                ],
            },
        },
        include: { participants: true },
    });

    console.log({ user, group });
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
