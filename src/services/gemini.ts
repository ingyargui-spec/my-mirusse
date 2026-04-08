import { GoogleGenerativeAI } from "@google/generative-ai";

export async function generateFinancialSummary(data: {
  currentMonthExpenses: any[];
  previousMonthExpenses: any[];
  categories: any[];
  savings: any[];
}) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return "Veuillez configurer votre clé API Gemini pour obtenir un résumé IA.";

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const currentTotal = data.currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
    const previousTotal = data.previousMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
    const diff = previousTotal === 0 ? 0 : ((currentTotal - previousTotal) / previousTotal) * 100;

    const prompt = `
      En tant qu'assistant financier personnel, analyse les données suivantes et donne un résumé court (3-4 phrases) en français.
      Dépenses ce mois-ci : ${currentTotal} XOF.
      Dépenses mois dernier : ${previousTotal} XOF.
      Variation : ${diff.toFixed(1)}%.
      Catégories avec plafonds : ${JSON.stringify(data.categories.map(c => ({ name: c.name, limit: c.monthly_limit, spent: data.currentMonthExpenses.filter(e => e.category_id === c.id).reduce((s, e) => s + e.amount, 0) })))}
      Épargne : ${JSON.stringify(data.savings.map(s => ({ name: s.name, progress: (s.current / s.goal) * 100 })))}

      Donne des conseils si des plafonds sont dépassés. Sois encourageant et précis.
    `;

    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Impossible de générer le résumé IA pour le moment.";
  }
}
