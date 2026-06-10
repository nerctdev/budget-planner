import { useRef, useState } from 'react';
import type { BudgetEntry } from '../App';
import { CATEGORY_EMOJIS, CATEGORY_COLORS } from '../App';
import { strings } from '../strings';

interface BudgetListProps {
  entries: BudgetEntry[];
  onDelete: (id: string) => void;
  onEdit: (entry: BudgetEntry) => void;
}

export default function BudgetList({ entries, onDelete, onEdit }: BudgetListProps) {
  const t = strings.en;
  const [swipingId, setSwipingId] = useState<string | null>(null);
  const touchStartX = useRef(0);
  const touchCurrentX = useRef(0);
  const [searchQuery, setSearchQuery] = useState('');

  const searched = searchQuery.trim()
    ? entries.filter((e) =>
        e.description.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : entries;

  const handleTouchStart = (e: React.TouchEvent, id: string) => {
    touchStartX.current = e.touches[0].clientX;
    touchCurrentX.current = e.touches[0].clientX;
    setSwipingId(id);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchCurrentX.current = e.touches[0].clientX;
    const diff = touchStartX.current - touchCurrentX.current;
    const el = e.currentTarget as HTMLElement;
    if (diff > 0 && diff < 120) {
      el.style.transform = `translateX(-${diff}px)`;
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const diff = touchStartX.current - touchCurrentX.current;
    const el = e.currentTarget as HTMLElement;
    if (diff > 60) {
      el.style.transform = 'translateX(-80px)';
      el.classList.add('swiping');
    } else {
      el.style.transform = 'translateX(0)';
      el.classList.remove('swiping');
    }
    setSwipingId(null);
  };

  const confirmDelete = (id: string, el: HTMLElement | null) => {
    if (el) {
      el.style.transform = 'translateX(-100%)';
      el.style.opacity = '0';
    }
    setTimeout(() => onDelete(id), 250);
  };

  return (
    <section className="list-section">
      {/* Search */}
      <div className="search-wrapper">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          className="search-input"
          placeholder={t.searchPlaceholder}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button className="search-clear" onClick={() => setSearchQuery('')}>
            ✕
          </button>
        )}
      </div>

      {searched.map((entry) => (
        <div
          key={entry.id}
          className="entry-wrapper"
          onTouchStart={(e) => handleTouchStart(e, entry.id)}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="entry-card card"
            onClick={() => {
              /* avoid navigating on swipe */
            }}
          >
            <div
              className="entry-category-dot"
              style={{ backgroundColor: CATEGORY_COLORS[entry.category] }}
            >
              <span className="entry-emoji">{CATEGORY_EMOJIS[entry.category]}</span>
            </div>
            <div className="entry-body" dir="auto">
              <span className="entry-desc">{entry.description}</span>
              <span className="entry-meta">
                {entry.category} · {entry.date}
              </span>
            </div>
            <div className="entry-amounts">
              <span
                className={`entry-amount ${entry.type === 'income' ? 'amount-income' : 'amount-expense'}`}
              >
                {entry.type === 'income' ? '+' : '-'}
                {t.currency}
                {entry.amount.toLocaleString()}
              </span>
            </div>
            <button
              className="entry-edit-btn"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(entry);
              }}
              aria-label={t.edit}
            >
              ✏️
            </button>
          </div>
          <button
            className="entry-delete"
            onClick={(e) => {
              const wrapper = (e.currentTarget as HTMLElement).closest('.entry-wrapper');
              const card = wrapper?.querySelector('.entry-card') as HTMLElement | null;
              confirmDelete(entry.id, card);
            }}
            aria-label={t.delete}
          >
            🗑️
          </button>
        </div>
      ))}
    </section>
  );
}
