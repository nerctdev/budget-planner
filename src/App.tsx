import { useState, useCallback, useEffect } from 'react';
import BudgetForm from './components/BudgetForm';
import BudgetList from './components/BudgetList';
import BudgetChart from './components/BudgetChart';
import { strings, type Lang } from './strings';

export type Category =
  | 'Food'
  | 'Transport'
  | 'Housing'
  | 'Entertainment'
  | 'Shopping'
  | 'Health'
  | 'Education'
  | 'Other';

export interface BudgetEntry {
  id: string;
  description: string;
  amount: number;
  category: Category;
  type: 'income' | 'expense';
  date: string;
}

const CATEGORIES: Category[] = [
  'Food',
  'Transport',
  'Housing',
  'Entertainment',
  'Shopping',
  'Health',
  'Education',
  'Other',
];

const CATEGORY_EMOJIS: Record<Category, string> = {
  Food: '🍽️',
  Transport: '🚗',
  Housing: '🏠',
  Entertainment: '🎬',
  Shopping: '🛍️',
  Health: '💊',
  Education: '📚',
  Other: '📦',
};

const CATEGORY_COLORS: Record<Category, string> = {
  Food: '#f59e0b',
  Transport: '#3b82f6',
  Housing: '#8b5cf6',
  Entertainment: '#ec4899',
  Shopping: '#14b8a6',
  Health: '#ef4444',
  Education: '#06b6d4',
  Other: '#6b7280',
};

export { CATEGORIES, CATEGORY_EMOJIS, CATEGORY_COLORS };

function useLocalStorage<T>(key: string, initial: T): [T, (v: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? (JSON.parse(stored) as T) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage full or unavailable */
    }
  }, [key, value]);

  return [value, setValue];
}

function getCurrentMonthKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export default function App() {
  const t = strings.en;
  const [entries, setEntries] = useLocalStorage<BudgetEntry[]>('bp_entries', []);
  const [budgetGoals, setBudgetGoals] = useLocalStorage<Record<string, number>>('bp_goals', {});
  const [categoryFilter, setCategoryFilter] = useState<Category | 'all'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [editingEntry, setEditingEntry] = useState<BudgetEntry | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [goalInput, setGoalInput] = useState('');

  const currentMonth = getCurrentMonthKey();
  const currentGoal = budgetGoals[currentMonth] || 0;

  const addEntry = useCallback(
    (entry: BudgetEntry) => {
      setEntries((prev) => [entry, ...prev]);
      setShowForm(false);
    },
    [setEntries],
  );

  const updateEntry = useCallback(
    (updated: BudgetEntry) => {
      setEntries((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
      setEditingEntry(null);
      setShowForm(false);
    },
    [setEntries],
  );

  const deleteEntry = useCallback(
    (id: string) => {
      setEntries((prev) => prev.filter((e) => e.id !== id));
    },
    [setEntries],
  );

  const setGoal = useCallback(
    (amount: number) => {
      setBudgetGoals((prev) => ({ ...prev, [currentMonth]: amount }));
      setShowGoalModal(false);
    },
    [currentMonth, setBudgetGoals],
  );

  const exportCSV = useCallback(() => {
    const header = 'Description,Amount,Category,Type,Date\n';
    const rows = entries
      .map(
        (e) =>
          `"${e.description.replace(/"/g, '""')}",${e.amount},${e.category},${e.type},${e.date}`,
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `budget_${currentMonth}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [entries, currentMonth]);

  const totalIncome = entries
    .filter((e) => e.type === 'income')
    .reduce((s, e) => s + e.amount, 0);
  const totalExpenses = entries
    .filter((e) => e.type === 'expense')
    .reduce((s, e) => s + e.amount, 0);
  const balance = totalIncome - totalExpenses;

  const currentMonthExpenses = entries
    .filter((e) => e.type === 'expense' && e.date.startsWith(currentMonth))
    .reduce((s, e) => s + e.amount, 0);

  const filteredEntries = entries
    .filter((e) => {
      if (categoryFilter !== 'all' && e.category !== categoryFilter) return false;
      if (dateFrom && e.date < dateFrom) return false;
      if (dateTo && e.date > dateTo) return false;
      return true;
    })
    .sort((a, b) => (a.date > b.date ? -1 : a.date < b.date ? 1 : 0));

  const handleEdit = useCallback((entry: BudgetEntry) => {
    setEditingEntry(entry);
    setShowForm(true);
  }, []);

  const handleCancelForm = useCallback(() => {
    setShowForm(false);
    setEditingEntry(null);
  }, []);

  // Close modal / form on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showGoalModal) setShowGoalModal(false);
        if (showForm) handleCancelForm();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showGoalModal, showForm, handleCancelForm]);

  const balanceClass =
    balance > 0 ? 'balance-positive' : balance < 0 ? 'balance-negative' : '';

  const goalPercent = currentGoal > 0 ? Math.min((currentMonthExpenses / currentGoal) * 100, 100) : 0;

  return (
    <div className="app" dir="auto">
      <header className="header">
        <div className="header-top">
          <h1 className="app-title">{t.appTitle}</h1>
          <button className="btn-icon" onClick={exportCSV} aria-label={t.exportCSV}>
            ⬇️
          </button>
        </div>

        <div className={`balance-card ${balanceClass}`}>
          <span className="balance-label">{t.balance}</span>
          <span className="balance-amount">
            {balance < 0 ? '- ' : ''}
            {t.currency}
            {Math.abs(balance).toLocaleString()}
          </span>
          <div className="balance-row">
            <span className="balance-sub">
              {t.income}: {t.currency}
              {totalIncome.toLocaleString()}
            </span>
            <span className="balance-sub">
              {t.expenses}: {t.currency}
              {totalExpenses.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Budget Goal Progress */}
        <button className="goal-card" onClick={() => setShowGoalModal(true)}>
          <div className="goal-header">
            <span className="goal-label">
              {currentGoal > 0 ? t.budgetGoal : t.setBudgetGoal}
            </span>
            <span className="goal-amount">
              {currentGoal > 0
                ? `${t.currency}${currentMonthExpenses.toLocaleString()} / ${t.currency}${currentGoal.toLocaleString()}`
                : t.tapToSet}
            </span>
          </div>
          {currentGoal > 0 && (
            <div className="goal-bar-track">
              <div
                className="goal-bar-fill"
                style={{ width: `${goalPercent}%` }}
              />
              <span
                className="goal-bar-text"
                style={{ left: `${Math.min(goalPercent + 2, 82)}%` }}
              >
                {Math.round(goalPercent)}%
              </span>
            </div>
          )}
          {currentGoal > 0 && goalPercent >= 100 && (
            <span className="goal-warning">{t.goalExceeded}</span>
          )}
        </button>

        {/* Filters */}
        <div className="filters">
          <select
            className="filter-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as Category | 'all')}
          >
            <option value="all">{t.allCategories}</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_EMOJIS[cat]} {cat}
              </option>
            ))}
          </select>
          <input
            type="date"
            className="filter-date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            aria-label={t.fromDate}
          />
          <input
            type="date"
            className="filter-date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            aria-label={t.toDate}
          />
        </div>
      </header>

      <main className="main">
        {!showForm && (
          <button className="btn-primary" onClick={() => setShowForm(true)}>
            + {t.addEntry}
          </button>
        )}

        {showForm && (
          <BudgetForm
            onSave={editingEntry ? updateEntry : addEntry}
            onCancel={handleCancelForm}
            editingEntry={editingEntry}
          />
        )}

        <BudgetChart entries={entries} currentMonth={currentMonth} />

        <BudgetList
          entries={filteredEntries}
          onDelete={deleteEntry}
          onEdit={handleEdit}
        />

        {filteredEntries.length === 0 && (
          <div className="empty-state">
            <span className="empty-icon">📊</span>
            <p>{t.noEntries}</p>
          </div>
        )}
      </main>

      {/* Goal Modal */}
      {showGoalModal && (
        <div className="modal-overlay" onClick={() => setShowGoalModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">{t.setBudgetGoal}</h2>
            <p className="modal-sub">{t.monthLabel}: {currentMonth}</p>
            <input
              type="number"
              className="input"
              placeholder={`${t.currency}0`}
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              min="0"
              autoFocus
            />
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowGoalModal(false)}>
                {t.cancel}
              </button>
              <button
                className="btn-primary"
                onClick={() => {
                  const amt = parseFloat(goalInput);
                  if (!isNaN(amt) && amt >= 0) setGoal(amt);
                }}
              >
                {t.save}
              </button>
            </div>
            {currentGoal > 0 && (
              <button
                className="btn-link"
                onClick={() => {
                  setBudgetGoals((prev) => ({ ...prev, [currentMonth]: 0 }));
                  setShowGoalModal(false);
                }}
              >
                {t.removeGoal}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
