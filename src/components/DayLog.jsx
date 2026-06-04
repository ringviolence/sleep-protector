import { useState, useCallback } from 'react';
import { getDayRecord, saveDayRecord, getSettings } from '../store';
import { computeScore, isRecordComplete } from '../scoring';
import TimePicker from './TimePicker';
import Checklist, { FallbackRoutine } from './Checklist';

const BEDTIME_PRESETS = ['00:00', '00:30', '01:00', '01:30', '02:00'];
const WAKE_PRESETS = ['08:00', '08:30', '09:00', '09:30', '10:00'];

// Parses "YYYY-MM-DD" into display header "June 3 → June 4"
function formatDayHeader(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const prev = new Date(y, m - 1, d - 1);
  const months = ['January','February','March','April','May','June',
    'July','August','September','October','November','December'];
  return `${months[prev.getMonth()]} ${prev.getDate()} → ${months[date.getMonth()]} ${date.getDate()}`;
}

function initItems(routineLabels, saved) {
  const items = {};
  routineLabels.forEach(l => { items[l] = saved?.[l] || 'open'; });
  return items;
}

export default function DayLog({ dateStr, onBack }) {
  const settings = getSettings();
  const saved = getDayRecord(dateStr);

  const [bedtime, setBedtime] = useState(saved?.bedtime || null);
  const [wake, setWake] = useState(saved?.wake || null);
  const [eveningItems, setEveningItems] = useState(
    () => initItems(settings.eveningRoutine, saved?.eveningItems)
  );
  const [morningItems, setMorningItems] = useState(
    () => initItems(settings.morningRoutine, saved?.morningItems)
  );
  const [eveningFallback, setEveningFallback] = useState(saved?.eveningFallback);
  const [morningFallback, setMorningFallback] = useState(saved?.morningFallback);
  const [note, setNote] = useState(saved?.note || '');
  const [dirty, setDirty] = useState(false);
  const [saved2, setSaved2] = useState(false);

  const mark = () => { setDirty(true); setSaved2(false); };

  const record = {
    bedtime, wake, eveningItems, morningItems,
    eveningFallback, morningFallback, note,
  };
  const complete = isRecordComplete(record, settings);
  const score = complete ? computeScore(record, settings) : null;

  function handleSave() {
    saveDayRecord(dateStr, record);
    setDirty(false);
    setSaved2(true);
  }

  function handleBack() {
    onBack();
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '16px 20px',
        borderBottom: '1px solid var(--border)',
        flexShrink: 0,
      }}>
        <button
          onClick={handleBack}
          style={{
            fontSize: 20,
            color: 'var(--text-dim)',
            padding: '4px 8px 4px 0',
          }}
        >←</button>
        <div style={{ fontSize: 16, fontWeight: 500, flex: 1 }}>
          {formatDayHeader(dateStr)}
        </div>
        {score !== null && (
          <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>
            {Math.round(score * 10) / 10}
          </div>
        )}
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px 20px' }}>
        <TimePicker
          label="Bedtime"
          value={bedtime}
          onChange={v => { setBedtime(v); mark(); }}
          mode="bedtime"
          presets={BEDTIME_PRESETS}
        />

        <TimePicker
          label="Wake"
          value={wake}
          onChange={v => { setWake(v); mark(); }}
          mode="wake"
          presets={WAKE_PRESETS}
        />

        {settings.eveningRoutine.length > 0 ? (
          <Checklist
            label="Evening routine"
            items={eveningItems}
            onChange={v => { setEveningItems(v); mark(); }}
          />
        ) : (
          <FallbackRoutine
            label="Evening routine"
            value={eveningFallback}
            onChange={v => { setEveningFallback(v); mark(); }}
          />
        )}

        {settings.morningRoutine.length > 0 ? (
          <Checklist
            label="Morning routine"
            items={morningItems}
            onChange={v => { setMorningItems(v); mark(); }}
          />
        ) : (
          <FallbackRoutine
            label="Morning routine"
            value={morningFallback}
            onChange={v => { setMorningFallback(v); mark(); }}
          />
        )}

        {/* Note */}
        <div style={{ marginBottom: 28 }}>
          <div style={{
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: '0.1em',
            color: 'var(--text-dim)',
            textTransform: 'uppercase',
            marginBottom: 10,
          }}>Note</div>
          <input
            value={note}
            onChange={e => { setNote(e.target.value); mark(); }}
            placeholder="why / why not"
            style={{
              width: '100%',
              background: 'var(--surface2)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              padding: '10px 12px',
              fontSize: 15,
              color: 'var(--text)',
            }}
          />
        </div>

        {/* Spacer for save button */}
        <div style={{ height: 80 }} />
      </div>

      {/* Save bar */}
      <div style={{
        padding: '12px 20px',
        borderTop: '1px solid var(--border)',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}>
        <button
          onClick={handleSave}
          style={{
            flex: 1,
            padding: '13px',
            borderRadius: 10,
            background: dirty ? 'var(--surface2)' : 'transparent',
            border: `1px solid ${dirty ? 'var(--border)' : 'var(--border)'}`,
            fontSize: 15,
            fontWeight: 500,
            color: dirty ? 'var(--text)' : 'var(--text-muted)',
          }}
        >
          Save
        </button>
        {saved2 && !dirty && (
          <span style={{ fontSize: 13, color: 'var(--text-dim)' }}>Saved</span>
        )}
      </div>
    </div>
  );
}
