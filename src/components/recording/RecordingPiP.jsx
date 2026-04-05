import { useEffect, useRef } from 'react';

export default function RecordingPiP({ isRecording, isPaused, duration, pointsCount, stopsCount }) {
  const pipWindowRef = useRef(null);

  const formatDuration = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const updatePipContent = () => {
    if (!pipWindowRef.current) return;
    const doc = pipWindowRef.current.document;
    const status = isPaused ? '⏸ מושהה' : '🔴 מקליט';
    const statusColor = isPaused ? '#F59E0B' : '#EF4444';
    doc.body.innerHTML = `
      <div style="
        background: #1e293b;
        color: white;
        font-family: system-ui, sans-serif;
        height: 100vh;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        direction: rtl;
        padding: 16px;
        box-sizing: border-box;
      ">
        <div style="font-size: 14px; color: ${statusColor}; font-weight: bold;">${status}</div>
        <div style="font-size: 36px; font-weight: bold; font-variant-numeric: tabular-nums;">${formatDuration(duration)}</div>
        <div style="display: flex; gap: 16px; font-size: 13px; color: #94a3b8;">
          <span>📍 ${pointsCount} נקודות</span>
          <span>🚏 ${stopsCount} תחנות</span>
        </div>
        <div style="font-size: 11px; color: #475569; margin-top: 4px;">ההקלטה ממשיכה ברקע</div>
      </div>
    `;
  };

  // Open PiP when recording starts, close when stops
  useEffect(() => {
    if (!isRecording) {
      if (pipWindowRef.current) {
        pipWindowRef.current.close();
        pipWindowRef.current = null;
      }
      return;
    }

    const openPip = async () => {
      if (!('documentPictureInPicture' in window)) return;
      if (pipWindowRef.current) return;

      try {
        const pipWindow = await window.documentPictureInPicture.requestWindow({
          width: 240,
          height: 160,
        });
        pipWindowRef.current = pipWindow;
        updatePipContent();

        pipWindow.addEventListener('pagehide', () => {
          pipWindowRef.current = null;
        });
      } catch (e) {
        // PiP not available or user dismissed - that's fine
      }
    };

    // Only open PiP when user hides the page (switches app/tab)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && isRecording) {
        openPip();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isRecording]);

  // Update PiP content whenever state changes
  useEffect(() => {
    updatePipContent();
  }, [duration, isPaused, pointsCount, stopsCount]);

  return null;
}