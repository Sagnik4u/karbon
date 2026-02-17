import bcrypt from 'bcrypt';
import prisma from '../src/utils/prisma';

async function addUser() {
    try {
        const email = 'john@gmmail.com';
        const password = '12345';
        const name = 'John';

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            console.log('User already exists!');
            return;
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
            },
        });

        console.log('✅ User created successfully!');
        console.log('Email:', user.email);
        console.log('Name:', user.name);
        console.log('ID:', user.id);
    } catch (error) {
        console.error('❌ Error creating user:', error);
    } finally {
        await prisma.$disconnect();
    }
}

addUser();
