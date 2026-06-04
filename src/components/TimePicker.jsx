import { useState } from 'react';
import { parseTimeInput, formatTime } from '../timeParser';

// Preset buttons + custom numeric pad
export default function TimePicker({ label, value, onChange, mode, presets }) {
  const [showCustom, setShowCustom] = useState(false);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  function handlePreset(t) {
    onChange(t);
    setShowCustom(false);
    setError('');
  }

  function handleCustomSubmit() {
    const parsed = parseTimeInput(input, mode);
    if (!parsed) {
      setError('Try: 115, 1130, 12, or 1:30pm');
      return;
    }
    onChange(parsed);
    setShowCustom(false);
    setInput('');
    setError('');
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') handleCustomSubmit();
    if (e.key === 'Escape') { setShowCustom(false); setInput(''); setError(''); }
  }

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

      {value && (
        <div style={{
          fontSize: 24,
          fontWeight: 300,
          color: 'var(--text)',
          marginBottom: 12,
          letterSpacing: '-0.02em',
        }}>
          {formatTime(value)}
        </div>
      )}

      {!showCustom ? (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {presets.map(t => (
            <button
              key={t}
              onClick={() => handlePreset(t)}
              style={{
                padding: '8px 14px',
                borderRadius: 8,
                background: value === t ? 'var(--surface2)' : 'transparent',
                border: `1px solid ${value === t ? 'var(--border)' : 'var(--border)'}`,
                fontSize: 14,
                color: value === t ? 'var(--text)' : 'var(--text-dim)',
                fontWeight: value === t ? 500 : 400,
              }}
            >
              {formatTime(t)}
            </button>
          ))}
          <button
            onClick={() => setShowCustom(true)}
            style={{
              padding: '8px 14px',
              borderRadius: 8,
              background: 'transparent',
              border: '1px solid var(--border)',
              fontSize: 14,
              color: 'var(--text-dim)',
            }}
          >
            custom
          </button>
        </div>
      ) : (
        <div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              autoFocus
              value={input}
              onChange={e => { setInput(e.target.value); setError(''); }}
              onKeyDown={handleKeyDown}
              placeholder="e.g. 115, 1130, 12"
              style={{
                background: 'var(--surface2)',
                border: `1px solid ${error ? 'var(--red-bright)' : 'var(--border)'}`,
                borderRadius: 8,
                padding: '8px 12px',
                fontSize: 15,
                width: 160,
                color: 'var(--text)',
              }}
            />
            <button
              onClick={handleCustomSubmit}
              style={{
                padding: '8px 16px',
                borderRadius: 8,
                background: 'var(--surface2)',
                border: '1px solid var(--border)',
                fontSize: 14,
                color: 'var(--text)',
              }}
            >Set</button>
            <button
              onClick={() => { setShowCustom(false); setInput(''); setError(''); }}
              style={{ fontSize: 13, color: 'var(--text-dim)', padding: '8px 4px' }}
            >cancel</button>
          </div>
          {error && (
            <div style={{ fontSize: 12, color: 'var(--red-bright)', marginTop: 6 }}>{error}</div>
          )}
        </div>
      )}
    </div>
  );
}
