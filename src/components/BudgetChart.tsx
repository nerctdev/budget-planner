import type { BudgetEntry } from '../App';
import { CATEGORIES, CATEGORY_EMOJIS, CATEGORY_COLORS } from '../App';
import { strings } from '../strings';

interface BudgetChartProps {
  entries: BudgetEntry[];
  currentMonth: string;
}

export default function BudgetChart({ entries, currentMonth }: BudgetChartProps) {
  const t = strings.en;

  const monthlyExpenses = entries.filter(
    (e) => e.type === 'expense' && e.date.startsWith(currentMonth),
  );

  const categoryTotals = CATEGORIES.map((cat) => ({
    category: cat,
    total: monthlyExpenses
      .filter((e) => e.category === cat)
      .reduce((s, e) => s + e.amount, 0),
  }));

  const maxTotal = Math.max(...categoryTotals.map((c) => c.total), 1);

  if (monthlyExpenses.length === 0) return null;

  return (
    <section className="chart-section card">
      <h2 className="chart-title">
        💰 {t.expenses} — {currentMonth}
      </h2>
      <div className="chart-bars">
        {categoryTotals.map(({ category, total }) => (
          <div key={category} className="chart-bar-group">
            <span className="chart-bar-emoji">{CATEGORY_EMOJIS[category]}</span>
            <div className="chart-bar-track">
              <div
                className="chart-bar-fill"
                style={{
                  height: `${(total / maxTotal) * 100}%`,
                  backgroundColor: CATEGORY_COLORS[category],
                }}
              />
            </div>
            <span className="chart-bar-amount">
              {total > 0 ? `${t.currency}${total.toLocaleString()}` : ''}
            </span>
            <span className="chart-bar-label">{category}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
