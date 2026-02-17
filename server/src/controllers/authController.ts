import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import prisma from '../utils/prisma';

const registerSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    name: z.string().min(2),
});

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string(),
});

export const register = async (req: Request, res: Response) => {
    try {
        const { email, password, name } = registerSchema.parse(req.body);

        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
            },
        });

        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'secret', {
            expiresIn: '7d',
        });

        res.status(201).json({ token, user: { id: user.id, email: user.email, name: user.name } });
    } catch (error) {
        console.error('Registration error:', error);
        if (error instanceof z.ZodError) {
            return res.status(400).json({
                error: 'Validation failed',
                details: (error as any).errors
            });
        }
        res.status(500).json({
            error: 'Internal server error',
            message: process.env.NODE_ENV !== 'production' ? (error as Error).message : undefined
        });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = loginSchema.parse(req.body);

        console.log('Login attempt:', { email, password, mockAuth: process.env.MOCK_AUTH });

        // Mock authentication for development (no database required)
        if (process.env.MOCK_AUTH === 'true') {
            if (email === 'john@gmmail.com' && password === '12345') {
                const mockUser = {
                    id: 'mock-user-id',
                    email: 'john@gmmail.com',
                    name: 'John'
                };
                const token = jwt.sign({ userId: mockUser.id }, process.env.JWT_SECRET || 'secret', {
                    expiresIn: '7d',
                });
                return res.json({ token, user: mockUser });
            } else {
                console.log('Mock auth failed for:', email);
                // Return specific error for mock mode to avoid hitting the broken DB
                return res.status(401).json({
                    error: 'Invalid credentials. Mock mode active: use john@gmmail.com / 12345'
                });
            }
        }

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'secret', {
            expiresIn: '7d',
        });

        res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
    } catch (error) {
        console.error('Login error:', error);
        if (error instanceof z.ZodError) {
            return res.status(400).json({
                error: 'Validation failed',
                details: (error as any).errors
            });
        }
        res.status(500).json({
            error: 'Internal server error',
            message: process.env.NODE_ENV !== 'production' ? (error as Error).message : undefined
        });
    }
};

export const getProfile = async (req: Request, res: Response) => {
    // @ts-ignore
    const userId = req.userId;
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user: { id: user.id, email: user.email, name: user.name } });
};
