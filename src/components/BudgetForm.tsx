import { useState } from 'react';
import type { BudgetEntry, Category } from '../App';
import { CATEGORIES, CATEGORY_EMOJIS } from '../App';
import { strings } from '../strings';

interface BudgetFormProps {
  onSave: (entry: BudgetEntry) => void;
  onCancel: () => void;
  editingEntry: BudgetEntry | null;
}

export default function BudgetForm({ onSave, onCancel, editingEntry }: BudgetFormProps) {
  const t = strings.en;
  const [description, setDescription] = useState(editingEntry?.description ?? '');
  const [amount, setAmount] = useState(editingEntry?.amount.toString() ?? '');
  const [category, setCategory] = useState<Category>(editingEntry?.category ?? 'Food');
  const [type, setType] = useState<'income' | 'expense'>(editingEntry?.type ?? 'expense');
  const [date, setDate] = useState(editingEntry?.date ?? new Date().toISOString().slice(0, 10));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(amount);
    if (!description.trim() || isNaN(parsed) || parsed <= 0) return;

    onSave({
      id: editingEntry?.id ?? crypto.randomUUID(),
      description: description.trim(),
      amount: parsed,
      category,
      type,
      date,
    });
  };

  return (
    <form className="budget-form card" onSubmit={handleSubmit}>
      <h2 className="form-title">
        {editingEntry ? t.editEntry : t.addEntry}
      </h2>

      <div className="form-group">
        <label className="form-label" htmlFor="desc">
          {t.description}
        </label>
        <input
          id="desc"
          className="input"
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Groceries, rent, salary..."
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label" htmlFor="amt">
            {t.amount}
          </label>
          <input
            id="amt"
            className="input"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0"
            min="0"
            step="0.01"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="type">
            {t.type}
          </label>
          <select
            id="type"
            className="input"
            value={type}
            onChange={(e) => setType(e.target.value as 'income' | 'expense')}
          >
            <option value="expense">{t.expenseOption}</option>
            <option value="income">{t.incomeOption}</option>
          </select>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">{t.category}</label>
        <div className="category-picker">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`category-chip ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              <span className="chip-emoji">{CATEGORY_EMOJIS[cat]}</span>
              <span className="chip-label">{cat}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="date">
          {t.date}
        </label>
        <input
          id="date"
          className="input"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </div>

      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          {t.cancel}
        </button>
        <button type="submit" className="btn-primary">
          {editingEntry ? t.save : t.addEntry}
        </button>
      </div>
    </form>
  );
}
