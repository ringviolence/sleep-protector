import { useEffect, useRef, useMemo } from 'react';
import { getDayRecord, getSettings, getAllDayKeys } from '../store';
import { dotState, computeScore } from '../scoring';

const DOT_COLORS = {
  green: 'var(--green)',
  yellow: 'var(--yellow)',
  red: 'var(--red)',
  grey: 'var(--grey)',
};

function toDateStr(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function parseLocal(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// Returns weeks array for a given month. Each week is 7 cells (Mon-Sun).
// Cell: { day: number|null, dateStr: string|null }
function buildMonthWeeks(year, month) {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  // Mon=0 ... Sun=6
  const startDow = (first.getDay() + 6) % 7;
  const days = last.getDate();

  const cells = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let d = 1; d <= days; d++) cells.push(d);
  // Pad to multiple of 7
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}

const MONTH_NAMES = ['January','February','March','April','May','June',
  'July','August','September','October','November','December'];
const DAY_NAMES = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

// Renders a single month section
function MonthSection({ year, month, dayData, settings, today, onDayTap }) {
  const weeks = buildMonthWeeks(year, month);

  return (
    <div style={{ marginBottom: 32 }}>
      <div style={{
        fontSize: 13,
        fontWeight: 600,
        letterSpacing: '0.08em',
        color: 'var(--text-dim)',
        textTransform: 'uppercase',
        padding: '0 16px 12px',
      }}>
        {MONTH_NAMES[month]} {year}
      </div>

      {/* Day-of-week header */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr) 40px', padding: '0 8px 4px' }}>
        {DAY_NAMES.map(d => (
          <div key={d} style={{
            textAlign: 'center',
            fontSize: 11,
            color: 'var(--text-muted)',
            fontWeight: 500,
            letterSpacing: '0.05em',
          }}>{d}</div>
        ))}
        <div />
      </div>

      {weeks.map((week, wi) => {
        // Weekly score sum
        let weekTotal = 0;
        let hasWeekData = false;
        week.forEach(day => {
          if (!day) return;
          const ds = toDateStr(year, month, day);
          const rec = dayData[ds];
          if (rec) {
            const s = computeScore(rec, settings);
            if (s !== null) { weekTotal += s; hasWeekData = true; }
          }
        });

        return (
          <div key={wi} style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr) 40px',
            padding: '2px 8px',
          }}>
            {week.map((day, di) => {
              if (!day) return <div key={di} />;
              const ds = toDateStr(year, month, day);
              const rec = dayData[ds];
              const state = dotState(rec, settings);
              const todayD = parseLocal(today);
              const thisD = new Date(year, month, day);
              const isToday = todayD.getTime() === thisD.getTime();

              return (
                <button
                  key={di}
                  onClick={() => onDayTap(ds)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '4px 0',
                  }}
                >
                  <div style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    background: state ? DOT_COLORS[state] : 'transparent',
                    border: isToday ? '1px solid var(--text-dim)' : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 14,
                    fontWeight: isToday ? 600 : 400,
                    color: state ? 'var(--text)' : isToday ? 'var(--text)' : 'var(--text-dim)',
                    transition: 'opacity 0.1s',
                  }}>
                    {day}
                  </div>
                </button>
              );
            })}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              paddingRight: 4,
              fontSize: 11,
              color: 'var(--text-muted)',
            }}>
              {hasWeekData ? Math.round(weekTotal) : ''}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function Calendar({ onDayTap }) {
  const todayStr = (() => {
    const n = new Date();
    return toDateStr(n.getFullYear(), n.getMonth(), n.getDate());
  })();

  const settings = getSettings();

  // Gather all day data
  const allKeys = getAllDayKeys();
  const dayData = {};
  allKeys.forEach(k => { dayData[k] = getDayRecord(k); });

  // Render 18 months: 6 before today's month through 12 after
  const months = useMemo(() => {
    const today = new Date();
    const result = [];
    for (let i = -6; i <= 12; i++) {
      const d = new Date(today.getFullYear(), today.getMonth() + i, 1);
      result.push({ year: d.getFullYear(), month: d.getMonth() });
    }
    return result;
  }, []);

  const todayMonthIndex = 6; // offset into months array
  const todayRef = useRef(null);

  useEffect(() => {
    if (todayRef.current) {
      todayRef.current.scrollIntoView({ block: 'start' });
    }
  }, []);

  return (
    <div style={{ height: '100%', overflowY: 'auto', paddingTop: 16 }}>
      {months.map(({ year, month }, i) => (
        <div key={`${year}-${month}`} ref={i === todayMonthIndex ? todayRef : null}>
          <MonthSection
            year={year}
            month={month}
            dayData={dayData}
            settings={settings}
            today={todayStr}
            onDayTap={onDayTap}
          />
        </div>
      ))}
    </div>
  );
}
