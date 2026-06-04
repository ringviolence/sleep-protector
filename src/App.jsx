import { useState } from 'react';
import Calendar from './components/Calendar';
import DayLog from './components/DayLog';
import Settings from './components/Settings';

export default function App() {
  const [screen, setScreen] = useState('calendar'); // 'calendar' | 'day' | 'settings'
  const [selectedDate, setSelectedDate] = useState(null);

  function openDay(dateStr) {
    setSelectedDate(dateStr);
    setScreen('day');
  }

  function goCalendar() {
    setScreen('calendar');
  }

  return (
    <div style={{
      height: '100dvh',
      maxWidth: 480,
      margin: '0 auto',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--bg)',
      position: 'relative',
    }}>
      {screen === 'calendar' && (
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {/* App bar */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px 8px',
            flexShrink: 0,
          }}>
            <div style={{
              fontSize: 18,
              fontWeight: 500,
              letterSpacing: '-0.01em',
              color: 'var(--text)',
            }}>Dusk</div>
            <button
              onClick={() => setScreen('settings')}
              style={{
                fontSize: 13,
                color: 'var(--text-dim)',
                padding: '6px 8px',
                letterSpacing: '0.05em',
              }}
            >settings</button>
          </div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <Calendar onDayTap={openDay} />
          </div>
        </div>
      )}

      {screen === 'day' && selectedDate && (
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <DayLog dateStr={selectedDate} onBack={goCalendar} />
        </div>
      )}

      {screen === 'settings' && (
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <Settings onBack={goCalendar} />
        </div>
      )}
    </div>
  );
}
