export const parseExpense = async (text: string) => {
    if (!process.env.OPENAI_API_KEY) {
        console.warn('OpenAI API key not found');
        return null;
    }
    // TODO: Implement OpenAI call
    return {
        description: 'Sample Expense',
        amount: 0,
        date: new Date(),
    };
};
