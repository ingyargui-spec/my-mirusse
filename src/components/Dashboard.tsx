import React, { useState, useEffect } from "react";
import { api, type Account, type Category, type Transaction, type Saving } from "../services/api";
import { formatCurrency, cn } from "../lib/utils";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Wallet, CreditCard, TrendingUp, TrendingDown, AlertCircle, ChevronLeft, ChevronRight, Sparkles, ArrowUpCircle, ArrowDownCircle } from "lucide-react";
import { motion } from "motion/react";
import { format, subMonths, addMonths } from "date-fns";
import { fr } from "date-fns/locale";
import { generateFinancialSummary } from "../services/gemini";

const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff8042", "#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

export default function Dashboard() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [previousTransactions, setPreviousTransactions] = useState<Transaction[]>([]);
  const [savings, setSavings] = useState<Saving[]>([]);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const monthKey = format(currentMonth, "yyyy-MM");
  const prevMonthKey = format(subMonths(currentMonth, 1), "yyyy-MM");

  const fetchData = async () => {
    const [accs, cats, txs, prevTxs, savs] = await Promise.all([
      api.getAccounts(),
      api.getCategories(),
      api.getTransactions(monthKey),
      api.getTransactions(prevMonthKey),
      api.getSavings(),
    ]);
    setAccounts(accs);
    setCategories(cats);
    setTransactions(txs);
    setPreviousTransactions(prevTxs);
    setSavings(savs);
  };

  useEffect(() => {
    fetchData();
  }, [currentMonth]);

  const totalSpent = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  
  const prevTotalSpent = previousTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const diffPercent = prevTotalSpent === 0 ? 0 : ((totalSpent - prevTotalSpent) / prevTotalSpent) * 100;

  const categoryData = categories.map(cat => {
    const spent = transactions
      .filter(t => t.category_id === cat.id && t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    return { name: cat.name, value: spent, limit: cat.monthly_limit };
  }).filter(c => c.value > 0);

  const handleAiSummary = async () => {
    setLoadingAi(true);
    const summary = await generateFinancialSummary({
      currentMonthExpenses: transactions.filter(t => t.type === 'expense'),
      previousMonthExpenses: previousTransactions.filter(t => t.type === 'expense'),
      categories,
      savings,
    });
    setAiSummary(summary);
    setLoadingAi(false);
  };

  return (
    <div className="space-y-8 p-4 md:p-8">
      {/* Header & Month Navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard financier</h1>
          <p className="text-slate-500">Gérez vos dépenses avec intelligence.</p>
        </div>
        <div className="flex items-center bg-white rounded-xl shadow-sm border border-slate-100 p-1">
          <button 
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className="p-2 hover:bg-slate-50 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-slate-600" />
          </button>
          <span className="px-4 font-medium text-slate-700 min-w-[140px] text-center capitalize">
            {format(currentMonth, "MMMM yyyy", { locale: fr })}
          </span>
          <button 
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className="p-2 hover:bg-slate-50 rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-slate-600" />
          </button>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {accounts.map(acc => (
          <motion.div 
            key={acc.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4"
          >
            <div className={cn(
              "p-3 rounded-xl",
              acc.id === "bank" ? "bg-blue-50 text-blue-600" : "bg-emerald-50 text-emerald-600"
            )}>
              {acc.id === "bank" ? <CreditCard /> : <Wallet />}
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">{acc.name}</p>
              <p className="text-xl font-bold text-slate-900">{formatCurrency(acc.balance)}</p>
            </div>
          </motion.div>
        ))}

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-slate-500 font-medium">Revenus du mois</p>
            <ArrowUpCircle className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-xl font-bold text-slate-900">{formatCurrency(totalIncome)}</p>
          <p className="text-xs mt-1 font-medium text-emerald-500">
            Entrées d'argent
          </p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-slate-500 font-medium">Dépenses totales</p>
            <TrendingUp className={cn("w-4 h-4", diffPercent > 0 ? "text-red-500" : "text-emerald-500")} />
          </div>
          <p className="text-xl font-bold text-slate-900">{formatCurrency(totalSpent)}</p>
          <p className={cn("text-xs mt-1 font-medium", diffPercent > 0 ? "text-red-500" : "text-emerald-500")}>
            {diffPercent > 0 ? "+" : ""}{diffPercent.toFixed(1)}% vs mois dernier
          </p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-slate-500 font-medium">Solde Net</p>
            {totalIncome - totalSpent >= 0 ? <TrendingUp className="w-4 h-4 text-emerald-500" /> : <TrendingDown className="w-4 h-4 text-red-500" />}
          </div>
          <p className={cn("text-xl font-bold", totalIncome - totalSpent >= 0 ? "text-emerald-600" : "text-red-600")}>
            {formatCurrency(totalIncome - totalSpent)}
          </p>
          <p className="text-xs mt-1 font-medium text-slate-400">
            Revenus - Dépenses
          </p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 rounded-2xl shadow-lg text-white"
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium opacity-90">Épargne totale</p>
            <Sparkles className="w-4 h-4 opacity-90" />
          </div>
          <p className="text-xl font-bold">{formatCurrency(savings.reduce((sum, s) => sum + s.current, 0))}</p>
          <p className="text-xs mt-1 opacity-80">Objectif: {formatCurrency(savings.reduce((sum, s) => sum + s.goal, 0))}</p>
        </motion.div>
      </div>

      {/* AI Summary */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-indigo-50 border border-indigo-100 p-6 rounded-2xl"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-indigo-700 font-semibold">
            <Sparkles className="w-5 h-5" />
            <span>Résumé IA & Recommandations</span>
          </div>
          {!aiSummary && (
            <button 
              onClick={handleAiSummary}
              disabled={loadingAi}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
            >
              {loadingAi ? "Génération..." : "Générer le résumé"}
            </button>
          )}
        </div>
        {aiSummary ? (
          <p className="text-indigo-900 leading-relaxed italic">"{aiSummary}"</p>
        ) : (
          <p className="text-indigo-600 text-sm">Cliquez sur le bouton pour obtenir une analyse personnalisée de vos finances ce mois-ci.</p>
        )}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Category Breakdown */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Répartition par catégorie</h3>
          <div className="h-[300px]">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">
                Aucune dépense ce mois-ci.
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            {categoryData.map((cat, i) => (
              <div key={cat.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span className="text-xs text-slate-600 truncate">{cat.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Limits & Alerts */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Plafonds mensuels</h3>
          <div className="space-y-6">
            {categories.map(cat => {
              const spent = transactions
                .filter(t => t.category_id === cat.id && t.type === 'expense')
                .reduce((sum, t) => sum + t.amount, 0);
              const percent = (spent / cat.monthly_limit) * 100;
              const isOver = spent > cat.monthly_limit;

              return (
                <div key={cat.id} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-slate-700">{cat.name}</span>
                    <span className={cn("font-bold", isOver ? "text-red-500" : "text-slate-900")}>
                      {formatCurrency(spent)} / {formatCurrency(cat.monthly_limit)}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(percent, 100)}%` }}
                      className={cn("h-full rounded-full transition-all", isOver ? "bg-red-500" : "bg-indigo-500")}
                    />
                  </div>
                  {isOver && (
                    <div className="flex items-center gap-1 text-red-500 text-[10px] font-bold uppercase tracking-wider">
                      <AlertCircle className="w-3 h-3" />
                      Plafond dépassé !
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Savings Progress */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold text-slate-900 mb-6">Objectifs d'épargne</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {savings.map(s => {
            const percent = (s.current / s.goal) * 100;
            return (
              <div key={s.id} className="space-y-4">
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-sm font-medium text-slate-500 uppercase tracking-wide">{s.name}</p>
                    <p className="text-2xl font-bold text-slate-900">{percent.toFixed(1)}%</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Progression</p>
                    <p className="text-sm font-bold text-slate-700">{formatCurrency(s.current)} / {formatCurrency(s.goal)}</p>
                  </div>
                </div>
                <div className="h-4 bg-slate-100 rounded-full overflow-hidden p-1">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(percent, 100)}%` }}
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full shadow-sm"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
