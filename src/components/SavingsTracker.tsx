import React, { useState, useEffect } from "react";
import { api, type Account, type Saving } from "../services/api";
import { formatCurrency, cn } from "../lib/utils";
import { PiggyBank, Plus, X, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function SavingsTracker({ onUpdate }: { onUpdate: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [savings, setSavings] = useState<Saving[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedSaving, setSelectedSaving] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    amount: "",
    account_id: "",
  });

  useEffect(() => {
    const load = async () => {
      const [accs, savs] = await Promise.all([
        api.getAccounts(),
        api.getSavings(),
      ]);
      setAccounts(accs);
      setSavings(savs);
    };
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount || !formData.account_id || !selectedSaving) return;

    setLoading(true);
    await api.addSavingContribution(selectedSaving, parseFloat(formData.amount), formData.account_id);
    
    setFormData({ amount: "", account_id: "" });
    setIsOpen(false);
    setLoading(false);
    onUpdate();
    
    const savs = await api.getSavings();
    setSavings(savs);
  };

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Suivi d'épargne</h2>
        <button 
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-all shadow-md active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Ajouter une contribution
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {savings.map(s => {
          const percent = (s.current / s.goal) * 100;
          return (
            <motion.div 
              key={s.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <PiggyBank className="w-24 h-24" />
              </div>
              
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{s.name}</h3>
                  <p className="text-sm text-slate-500">Objectif: {formatCurrency(s.goal)}</p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-black text-purple-600">{percent.toFixed(1)}%</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-slate-600">Actuel: {formatCurrency(s.current)}</span>
                  <span className="text-slate-400">Restant: {formatCurrency(s.goal - s.current)}</span>
                </div>
                <div className="h-6 bg-slate-100 rounded-2xl overflow-hidden p-1.5 shadow-inner">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(percent, 100)}%` }}
                    className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-xl shadow-sm"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-purple-600 font-bold uppercase tracking-widest">
                <Sparkles className="w-4 h-4" />
                {percent >= 100 ? "Objectif atteint !" : "En bonne voie"}
              </div>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900">Nouvelle contribution</h3>
                <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-100 rounded-lg">
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Objectif d'épargne</label>
                  <select 
                    required
                    value={selectedSaving || ""}
                    onChange={e => setSelectedSaving(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-500 outline-none"
                  >
                    <option value="">Choisir...</option>
                    {savings.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Montant</label>
                  <input 
                    type="number" 
                    required
                    value={formData.amount}
                    onChange={e => setFormData({...formData, amount: e.target.value})}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-500 outline-none transition-all"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Prélever sur le compte</label>
                  <select 
                    required
                    value={formData.account_id}
                    onChange={e => setFormData({...formData, account_id: e.target.value})}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-500 outline-none"
                  >
                    <option value="">Choisir...</option>
                    {accounts.map(acc => <option key={acc.id} value={acc.id}>{acc.name}</option>)}
                  </select>
                </div>
                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all disabled:opacity-50"
                >
                  {loading ? "Enregistrement..." : "Ajouter à l'épargne"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
