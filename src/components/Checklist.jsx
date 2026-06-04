// Three-state checklist: open → done → not-done → open
// items: { [label]: 'open'|'done'|'not-done' }

const STATE_CYCLE = { open: 'done', done: 'not-done', 'not-done': 'open' };
const STATE_GLYPH = { open: '○', done: '✓', 'not-done': '✗' };
const STATE_COLOR = {
  open: 'var(--text-muted)',
  done: 'var(--green-bright)',
  'not-done': 'var(--red-bright)',
};

export default function Checklist({ label, items, onChange }) {
  const labels = Object.keys(items);

  function tap(lbl) {
    const current = items[lbl] || 'open';
    onChange({ ...items, [lbl]: STATE_CYCLE[current] });
  }

  if (labels.length === 0) return null;

  return (
    <div style={{ marginBottom: 28 }}>
      <div style={{
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: '0.1em',
        color: 'var(--text-dim)',
        textTransform: 'uppercase',
        marginBottom: 10,
      }}>{label}</div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {labels.map(lbl => {
          const state = items[lbl] || 'open';
          return (
            <button
              key={lbl}
              onClick={() => tap(lbl)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 0',
                borderBottom: '1px solid var(--border)',
                textAlign: 'left',
              }}
            >
              <span style={{
                fontSize: 16,
                width: 20,
                textAlign: 'center',
                color: STATE_COLOR[state],
                fontWeight: state === 'open' ? 300 : 500,
              }}>
                {STATE_GLYPH[state]}
              </span>
              <span style={{
                fontSize: 15,
                color: state === 'open' ? 'var(--text-dim)' : 'var(--text)',
              }}>
                {lbl}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Fallback for when no routine items are defined
const FALLBACK_STATES = { done: 5, partial: 3, skip: 1 };
const FALLBACK_LABELS = { done: 'Done', partial: 'Partial', skip: 'Skip' };

export function FallbackRoutine({ label, value, onChange }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <div style={{
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: '0.1em',
        color: 'var(--text-dim)',
        textTransform: 'uppercase',
        marginBottom: 10,
      }}>{label}</div>

      <div style={{ display: 'flex', gap: 8 }}>
        {['done', 'partial', 'skip'].map(k => (
          <button
            key={k}
            onClick={() => onChange(FALLBACK_STATES[k])}
            style={{
              padding: '8px 20px',
              borderRadius: 8,
              background: value === FALLBACK_STATES[k] ? 'var(--surface2)' : 'transparent',
              border: `1px solid ${value === FALLBACK_STATES[k] ? 'var(--border)' : 'var(--border)'}`,
              fontSize: 14,
              color: value === FALLBACK_STATES[k] ? 'var(--text)' : 'var(--text-dim)',
            }}
          >
            {FALLBACK_LABELS[k]}
          </button>
        ))}
      </div>
    </div>
  );
}
