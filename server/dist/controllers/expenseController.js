"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteExpense = exports.createExpense = void 0;
const zod_1 = require("zod");
const prisma_1 = __importDefault(require("../utils/prisma"));
const splitSchema = zod_1.z.object({
    participantId: zod_1.z.string(),
    amount: zod_1.z.number(),
});
const createExpenseSchema = zod_1.z.object({
    description: zod_1.z.string().min(1, 'Description is required'),
    amount: zod_1.z.number().positive('Amount must be positive'),
    date: zod_1.z.string().optional(), // ISO string
    payerId: zod_1.z.string(),
    groupId: zod_1.z.string(),
    splits: zod_1.z.array(splitSchema).min(1, 'At least one split is required'),
});
const createExpense = async (req, res) => {
    try {
        const { description, amount, date, payerId, groupId, splits } = createExpenseSchema.parse(req.body);
        // Verify payer exists
        const payer = await prisma_1.default.participant.findUnique({ where: { id: payerId } });
        if (!payer) {
            return res.status(404).json({ error: 'Payer not found' });
        }
        // Verify group exists
        const group = await prisma_1.default.group.findUnique({ where: { id: groupId } });
        if (!group) {
            return res.status(404).json({ error: 'Group not found' });
        }
        // Verify total splits equal amount
        const totalSplit = splits.reduce((sum, split) => sum + split.amount, 0);
        if (Math.abs(totalSplit - amount) > 0.01) {
            return res.status(400).json({
                error: 'Split amounts do not match total amount',
                details: { expected: amount, actual: totalSplit }
            });
        }
        const expense = await prisma_1.default.expense.create({
            data: {
                description,
                amount,
                date: date ? new Date(date) : new Date(),
                payerId,
                groupId,
                splits: {
                    create: splits.map(split => ({
                        participantId: split.participantId,
                        amount: split.amount,
                    })),
                },
            },
            include: {
                splits: true,
                payer: true,
            },
        });
        res.status(201).json(expense);
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            return res.status(400).json({
                error: 'Validation failed',
                details: error.errors
            });
        }
        console.error('Error creating expense:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.createExpense = createExpense;
const deleteExpense = async (req, res) => {
    try {
        const { id } = req.params;
        const expense = await prisma_1.default.expense.findUnique({ where: { id: String(id) } });
        if (!expense) {
            return res.status(404).json({ error: 'Expense not found' });
        }
        await prisma_1.default.expense.delete({ where: { id: String(id) } });
        res.json({ message: 'Expense deleted successfully' });
    }
    catch (error) {
        console.error('Error deleting expense:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.deleteExpense = deleteExpense;
