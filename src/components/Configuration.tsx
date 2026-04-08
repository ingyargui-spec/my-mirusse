import React, { useState, useEffect } from "react";
import { api, type Account, type Category, type Saving } from "../services/api";
import { formatCurrency, cn } from "../lib/utils";
import { Plus, Trash2, Edit2, Save, X, Settings, Wallet, Tag, PiggyBank } from "lucide-react";
import { motion } from "motion/react";

export default function Configuration({ onUpdate }: { onUpdate: () => void }) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [savings, setSavings] = useState<Saving[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<any>({});

  const loadData = async () => {
    const [accs, cats, savs] = await Promise.all([
      api.getAccounts(),
      api.getCategories(),
      api.getSavings(),
    ]);
    setAccounts(accs);
    setCategories(cats);
    setSavings(savs);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddAccount = async () => {
    const name = prompt("Nom du compte :");
    if (!name) return;
    const balance = parseFloat(prompt("Solde initial :", "0") || "0");
    await api.addAccount({ name, balance });
    loadData();
    onUpdate();
  };

  const handleAddCategory = async () => {
    const name = prompt("Nom de la catégorie :");
    if (!name) return;
    const monthly_limit = parseFloat(prompt("Plafond mensuel :", "0") || "0");
    await api.addCategory({ name, monthly_limit });
    loadData();
    onUpdate();
  };

  const handleAddSaving = async () => {
    const name = prompt("Nom de l'épargne :");
    if (!name) return;
    const goal = parseFloat(prompt("Objectif :", "0") || "0");
    await api.addSaving({ name, goal, current: 0 });
    loadData();
    onUpdate();
  };

  const handleDelete = async (type: 'account' | 'category' | 'saving', id: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cet élément ?")) return;
    if (type === 'account') await api.deleteAccount(id);
    if (type === 'category') await api.deleteCategory(id);
    if (type === 'saving') await api.deleteSaving(id);
    loadData();
    onUpdate();
  };

  const startEdit = (type: string, item: any) => {
    setEditingId(item.id);
    setEditData({ ...item, type });
  };

  const saveEdit = async () => {
    if (!editingId) return;
    if (editData.type === 'account') await api.updateAccount(editingId, { name: editData.name, balance: editData.balance });
    if (editData.type === 'category') await api.updateCategory(editingId, { name: editData.name, monthly_limit: editData.monthly_limit });
    if (editData.type === 'saving') await api.updateSaving(editingId, { name: editData.name, goal: editData.goal, current: editData.current });
    
    setEditingId(null);
    loadData();
    onUpdate();
  };

  return (
    <div className="p-4 md:p-8 space-y-12 pb-24">
      <div className="flex items-center gap-3">
        <Settings className="w-8 h-8 text-indigo-600" />
        <h2 className="text-3xl font-bold text-slate-900">Configuration</h2>
      </div>

      {/* Accounts Management */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-700 font-bold">
            <Wallet className="w-5 h-5" />
            <h3>Comptes de dépense</h3>
          </div>
          <button onClick={handleAddAccount} className="text-sm font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
            <Plus className="w-4 h-4" /> Ajouter
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.map(acc => (
            <div key={acc.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              {editingId === acc.id ? (
                <div className="flex-1 space-y-2 mr-4">
                  <input 
                    className="w-full text-sm font-bold border-b border-indigo-200 outline-none"
                    value={editData.name}
                    onChange={e => setEditData({...editData, name: e.target.value})}
                  />
                  <input 
                    type="number"
                    className="w-full text-xs text-slate-500 border-b border-indigo-200 outline-none"
                    value={editData.balance}
                    onChange={e => setEditData({...editData, balance: parseFloat(e.target.value)})}
                  />
                </div>
              ) : (
                <div>
                  <p className="font-bold text-slate-900">{acc.name}</p>
                  <p className="text-xs text-slate-500">{formatCurrency(acc.balance)}</p>
                </div>
              )}
              <div className="flex items-center gap-1">
                {editingId === acc.id ? (
                  <>
                    <button onClick={saveEdit} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg"><Save className="w-4 h-4" /></button>
                    <button onClick={() => setEditingId(null)} className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg"><X className="w-4 h-4" /></button>
                  </>
                ) : (
                  <>
                    <button onClick={() => startEdit('account', acc)} className="p-2 text-slate-400 hover:text-indigo-600 rounded-lg"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete('account', acc.id)} className="p-2 text-slate-400 hover:text-red-600 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories Management */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-700 font-bold">
            <Tag className="w-5 h-5" />
            <h3>Catégories & Plafonds</h3>
          </div>
          <button onClick={handleAddCategory} className="text-sm font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
            <Plus className="w-4 h-4" /> Ajouter
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map(cat => (
            <div key={cat.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              {editingId === cat.id ? (
                <div className="flex-1 space-y-2 mr-4">
                  <input 
                    className="w-full text-sm font-bold border-b border-indigo-200 outline-none"
                    value={editData.name}
                    onChange={e => setEditData({...editData, name: e.target.value})}
                  />
                  <input 
                    type="number"
                    className="w-full text-xs text-slate-500 border-b border-indigo-200 outline-none"
                    value={editData.monthly_limit}
                    onChange={e => setEditData({...editData, monthly_limit: parseFloat(e.target.value)})}
                  />
                </div>
              ) : (
                <div>
                  <p className="font-bold text-slate-900">{cat.name}</p>
                  <p className="text-xs text-slate-500">Plafond: {formatCurrency(cat.monthly_limit)}</p>
                </div>
              )}
              <div className="flex items-center gap-1">
                {editingId === cat.id ? (
                  <>
                    <button onClick={saveEdit} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg"><Save className="w-4 h-4" /></button>
                    <button onClick={() => setEditingId(null)} className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg"><X className="w-4 h-4" /></button>
                  </>
                ) : (
                  <>
                    <button onClick={() => startEdit('category', cat)} className="p-2 text-slate-400 hover:text-indigo-600 rounded-lg"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete('category', cat.id)} className="p-2 text-slate-400 hover:text-red-600 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Savings Management */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-700 font-bold">
            <PiggyBank className="w-5 h-5" />
            <h3>Objectifs d'épargne</h3>
          </div>
          <button onClick={handleAddSaving} className="text-sm font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
            <Plus className="w-4 h-4" /> Ajouter
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {savings.map(s => (
            <div key={s.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
              {editingId === s.id ? (
                <div className="flex-1 space-y-2 mr-4">
                  <input 
                    className="w-full text-sm font-bold border-b border-indigo-200 outline-none"
                    value={editData.name}
                    onChange={e => setEditData({...editData, name: e.target.value})}
                  />
                  <div className="flex gap-2">
                    <input 
                      type="number"
                      placeholder="Objectif"
                      className="w-1/2 text-xs text-slate-500 border-b border-indigo-200 outline-none"
                      value={editData.goal}
                      onChange={e => setEditData({...editData, goal: parseFloat(e.target.value)})}
                    />
                    <input 
                      type="number"
                      placeholder="Actuel"
                      className="w-1/2 text-xs text-slate-500 border-b border-indigo-200 outline-none"
                      value={editData.current}
                      onChange={e => setEditData({...editData, current: parseFloat(e.target.value)})}
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <p className="font-bold text-slate-900">{s.name}</p>
                  <p className="text-xs text-slate-500">Objectif: {formatCurrency(s.goal)}</p>
                  <p className="text-[10px] text-indigo-600 font-bold">Actuel: {formatCurrency(s.current)}</p>
                </div>
              )}
              <div className="flex items-center gap-1">
                {editingId === s.id ? (
                  <>
                    <button onClick={saveEdit} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg"><Save className="w-4 h-4" /></button>
                    <button onClick={() => setEditingId(null)} className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg"><X className="w-4 h-4" /></button>
                  </>
                ) : (
                  <>
                    <button onClick={() => startEdit('saving', s)} className="p-2 text-slate-400 hover:text-indigo-600 rounded-lg"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete('saving', s.id)} className="p-2 text-slate-400 hover:text-red-600 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
