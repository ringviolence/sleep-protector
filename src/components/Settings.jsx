import { useState } from 'react';
import { getSettings, saveSettings } from '../store';
import { parseTimeInput, formatTime } from '../timeParser';

function TimeField({ label, value, onChange, mode }) {
  const [input, setInput] = useState('');
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');

  function commit() {
    if (!input) { setEditing(false); return; }
    const parsed = parseTimeInput(input, mode);
    if (!parsed) { setError('Invalid'); return; }
    onChange(parsed);
    setInput('');
    setEditing(false);
    setError('');
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
      <div style={{ fontSize: 15, color: 'var(--text-dim)' }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {editing ? (
          <>
            <input
              autoFocus
              value={input}
              onChange={e => { setInput(e.target.value); setError(''); }}
              onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEditing(false); }}
              placeholder="e.g. 1am, 830"
              style={{
                background: 'var(--surface2)',
                border: `1px solid ${error ? 'var(--red-bright)' : 'var(--border)'}`,
                borderRadius: 6,
                padding: '6px 10px',
                fontSize: 14,
                width: 120,
                color: 'var(--text)',
              }}
            />
            <button onClick={commit} style={{ fontSize: 13, color: 'var(--text-dim)' }}>set</button>
          </>
        ) : (
          <button onClick={() => setEditing(true)} style={{ fontSize: 15, color: 'var(--text)' }}>
            {formatTime(value)}
          </button>
        )}
      </div>
    </div>
  );
}

function RoutineEditor({ label, items, onChange }) {
  const [newItem, setNewItem] = useState('');
  const [dragging, setDragging] = useState(null);

  function add() {
    const trimmed = newItem.trim();
    if (!trimmed || items.includes(trimmed) || items.length >= 8) return;
    onChange([...items, trimmed]);
    setNewItem('');
  }

  function remove(i) {
    onChange(items.filter((_, idx) => idx !== i));
  }

  function moveUp(i) {
    if (i === 0) return;
    const next = [...items];
    [next[i - 1], next[i]] = [next[i], next[i - 1]];
    onChange(next);
  }

  function moveDown(i) {
    if (i === items.length - 1) return;
    const next = [...items];
    [next[i], next[i + 1]] = [next[i + 1], next[i]];
    onChange(next);
  }

  return (
    <div style={{ marginBottom: 32 }}>
      <div style={{
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: '0.1em',
        color: 'var(--text-dim)',
        textTransform: 'uppercase',
        marginBottom: 12,
      }}>{label}</div>

      {items.map((item, i) => (
        <div key={i} style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '10px 0',
          borderBottom: '1px solid var(--border)',
        }}>
          <div style={{ flex: 1, fontSize: 15 }}>{item}</div>
          <button onClick={() => moveUp(i)} style={{ fontSize: 13, color: 'var(--text-muted)', padding: '4px' }}>↑</button>
          <button onClick={() => moveDown(i)} style={{ fontSize: 13, color: 'var(--text-muted)', padding: '4px' }}>↓</button>
          <button onClick={() => remove(i)} style={{ fontSize: 13, color: 'var(--text-muted)', padding: '4px' }}>×</button>
        </div>
      ))}

      {items.length < 8 && (
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <input
            value={newItem}
            onChange={e => setNewItem(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') add(); }}
            placeholder="Add item"
            style={{
              flex: 1,
              background: 'var(--surface2)',
              border: '1px solid var(--border)',
              borderRadius: 6,
              padding: '8px 10px',
              fontSize: 14,
              color: 'var(--text)',
            }}
          />
          <button
            onClick={add}
            style={{
              padding: '8px 14px',
              borderRadius: 6,
              background: 'var(--surface2)',
              border: '1px solid var(--border)',
              fontSize: 14,
              color: 'var(--text-dim)',
            }}
          >Add</button>
        </div>
      )}
    </div>
  );
}

function ThresholdField({ label, value, onChange }) {
  const [editing, setEditing] = useState(false);
  const [input, setInput] = useState('');

  function commit() {
    const n = parseInt(input, 10);
    if (!isNaN(n)) onChange(n);
    setEditing(false);
    setInput('');
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
      <div style={{ fontSize: 15, color: 'var(--text-dim)' }}>{label}</div>
      {editing ? (
        <input
          autoFocus
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEditing(false); }}
          style={{
            background: 'var(--surface2)',
            border: '1px solid var(--border)',
            borderRadius: 6,
            padding: '6px 10px',
            fontSize: 14,
            width: 60,
            color: 'var(--text)',
            textAlign: 'right',
          }}
        />
      ) : (
        <button onClick={() => setEditing(true)} style={{ fontSize: 15, color: 'var(--text)' }}>
          {value}
        </button>
      )}
    </div>
  );
}

export default function Settings({ onBack }) {
  const [settings, setSettings] = useState(getSettings);

  function update(patch) {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveSettings(next);
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '16px 20px',
        borderBottom: '1px solid var(--border)',
        flexShrink: 0,
      }}>
        <button onClick={onBack} style={{ fontSize: 20, color: 'var(--text-dim)', padding: '4px 8px 4px 0' }}>←</button>
        <div style={{ fontSize: 16, fontWeight: 500 }}>Settings</div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '24px 20px' }}>
        <div style={{ marginBottom: 32 }}>
          <div style={{
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: '0.1em',
            color: 'var(--text-dim)',
            textTransform: 'uppercase',
            marginBottom: 4,
          }}>Targets</div>
          <TimeField
            label="Bedtime target"
            value={settings.bedtimeTarget}
            onChange={v => update({ bedtimeTarget: v })}
            mode="bedtime"
          />
          <TimeField
            label="Wake target"
            value={settings.wakeTarget}
            onChange={v => update({ wakeTarget: v })}
            mode="wake"
          />
        </div>

        <div style={{ marginBottom: 32 }}>
          <div style={{
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: '0.1em',
            color: 'var(--text-dim)',
            textTransform: 'uppercase',
            marginBottom: 4,
          }}>Score thresholds</div>
          <ThresholdField
            label="Green ≥"
            value={settings.thresholds.green}
            onChange={v => update({ thresholds: { ...settings.thresholds, green: v } })}
          />
          <ThresholdField
            label="Yellow ≥"
            value={settings.thresholds.yellow}
            onChange={v => update({ thresholds: { ...settings.thresholds, yellow: v } })}
          />
        </div>

        <RoutineEditor
          label="Evening routine"
          items={settings.eveningRoutine}
          onChange={v => update({ eveningRoutine: v })}
        />

        <RoutineEditor
          label="Morning routine"
          items={settings.morningRoutine}
          onChange={v => update({ morningRoutine: v })}
        />
      </div>
    </div>
  );
}
