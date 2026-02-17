"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getGroupExpenses = exports.deleteGroup = exports.addParticipant = exports.getGroup = exports.getGroups = exports.createGroup = void 0;
const zod_1 = require("zod");
const prisma_1 = __importDefault(require("../utils/prisma"));
const createGroupSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    description: zod_1.z.string().optional(),
});
const addParticipantSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    email: zod_1.z.string().email().optional(), // For linking to user
});
const createGroup = async (req, res) => {
    try {
        const { name, description } = createGroupSchema.parse(req.body);
        // @ts-ignore
        const userId = req.userId;
        const group = await prisma_1.default.group.create({
            data: {
                name,
                description,
                creatorId: userId,
                participants: {
                    create: {
                        name: 'You', // Creator is automatically a participant
                        userId: userId,
                    },
                },
            },
            include: {
                participants: true,
            },
        });
        res.status(201).json(group);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({ error: error.errors });
        }
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.createGroup = createGroup;
const getGroups = async (req, res) => {
    // @ts-ignore
    const userId = req.userId;
    const groups = await prisma_1.default.group.findMany({
        where: {
            participants: {
                some: {
                    userId: userId,
                },
            },
        },
        include: {
            participants: true,
            _count: {
                select: { expenses: true },
            },
        },
    });
    res.json(groups);
};
exports.getGroups = getGroups;
const getGroup = async (req, res) => {
    const { id } = req.params;
    const group = await prisma_1.default.group.findUnique({
        where: { id: String(id) },
        include: {
            participants: true,
            expenses: {
                include: {
                    payer: true,
                    splits: true,
                },
                orderBy: { date: 'desc' },
            },
        },
    });
    if (!group)
        return res.status(404).json({ error: 'Group not found' });
    res.json(group);
};
exports.getGroup = getGroup;
const addParticipant = async (req, res) => {
    const { id } = req.params;
    try {
        const { name, email } = addParticipantSchema.parse(req.body);
        let userId = null;
        if (email) {
            const user = await prisma_1.default.user.findUnique({ where: { email } });
            if (user)
                userId = user.id;
        }
        const participant = await prisma_1.default.participant.create({
            data: {
                name,
                groupId: String(id),
                userId,
            },
        });
        res.status(201).json(participant);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({ error: error.errors });
        }
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.addParticipant = addParticipant;
const deleteGroup = async (req, res) => {
    const { id } = req.params;
    // @ts-ignore
    const userId = req.userId;
    const group = await prisma_1.default.group.findUnique({ where: { id: String(id) } });
    if (!group)
        return res.status(404).json({ error: 'Group not found' });
    if (group.creatorId !== userId) {
        return res.status(403).json({ error: 'Only the creator can delete the group' });
    }
    await prisma_1.default.group.delete({ where: { id: String(id) } });
    res.json({ message: 'Group deleted' });
};
exports.deleteGroup = deleteGroup;
const getGroupExpenses = async (req, res) => {
    const { id } = req.params;
    const { search, participantId, startDate, endDate, minAmount, maxAmount } = req.query;
    const whereClause = {
        groupId: String(id),
    };
    if (search) {
        whereClause.description = { contains: String(search), mode: 'insensitive' };
    }
    if (participantId) {
        whereClause.OR = [
            { payerId: String(participantId) },
            { splits: { some: { participantId: String(participantId) } } },
        ];
    }
    if (startDate || endDate) {
        whereClause.date = {};
        if (startDate)
            whereClause.date.gte = new Date(String(startDate));
        if (endDate)
            whereClause.date.lte = new Date(String(endDate));
    }
    if (minAmount || maxAmount) {
        whereClause.amount = {};
        if (minAmount)
            whereClause.amount.gte = Number(minAmount);
        if (maxAmount)
            whereClause.amount.lte = Number(maxAmount);
    }
    const expenses = await prisma_1.default.expense.findMany({
        where: whereClause,
        include: {
            payer: true,
            splits: {
                include: { participant: true },
            },
        },
        orderBy: { date: 'desc' },
    });
    res.json(expenses);
};
exports.getGroupExpenses = getGroupExpenses;
