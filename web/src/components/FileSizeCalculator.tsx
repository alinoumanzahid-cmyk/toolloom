'use client';

import { useState } from 'react';
import { audioBytes, clockText, rawImageBytes, sizeText, transferSeconds, videoBytes, wavBytes } from '@/lib/units/filesize';
import { Field, num } from './CalcParts';
import { useScreen } from '@/i18n/Screen';

const MODES = ['video', 'audio', 'image', 'files'] as const;
type Mode = (typeof MODES)[number];
const VIDEO = [['480p', '2.5'], ['720p', '5'], ['1080p', '8'], ['1440p', '16'], ['4K', '40']] as const;
const AUDIO = ['96', '128', '192', '256', '320'] as const;

export function FileSizeCalculator() {
  const { s } = useScreen();
  const [mode, setMode] = useState<Mode>('video');
  const [hours, setHours] = useState('0');
  const [minutes, setMinutes] = useState('10');
  const [secs, setSecs] = useState('0');
  const [quality, setQuality] = useState('8');
  const [mbps, setMbps] = useState('8');
  const [sound, setSound] = useState('128');
  const [format, setFormat] = useState('192');
  const [width, setWidth] = useState('4000');
  const [height, setHeight] = useState('3000');
  const [depth, setDepth] = useState('24');
  const [files, setFiles] = useState<{ name: string; size: number }[]>([]);
  const [speed, setSpeed] = useState('20');

  const time = [hours, minutes, secs].map((v) => num(v) ?? 0);
  const seconds = time.every((v) => v >= 0) ? time[0] * 3600 + time[1] * 60 + time[2] : 0;

  let bytes: number | null = null;
  if (mode === 'video') {
    const v = num(mbps), a = num(sound);
    if (v !== null && v > 0 && a !== null && a >= 0 && seconds > 0) bytes = videoBytes(v, a, seconds);
  } else if (mode === 'audio') {
    if (seconds > 0) bytes = format === 'wav' ? wavBytes(44100, 16, 2, seconds) : audioBytes(Number(format), seconds);
  } else if (mode === 'image') {
    const w = num(width), h = num(height);
    if (w !== null && w > 0 && h !== null && h > 0) bytes = rawImageBytes(w, h, Number(depth));
  } else if (files.length) bytes = files.reduce((n, f) => n + f.size, 0);

  // s('needFiles') s('needValues') s('rawSize') s('totalSize') s('estimatedSize')
  const link = num(speed);

  return (
    <section className="tool-box" aria-label={s('ariaTool')}>
      <div className="tabs" role="tablist" aria-label={s('ariaMode')}>
        {/* s('tab.video') s('tab.audio') s('tab.image') s('tab.files') */}
        {MODES.map((m) => <button key={m} type="button" role="tab" aria-selected={mode === m} className={`tab${mode === m ? ' tab-active' : ''}`} onClick={() => setMode(m)}>{s(`tab.${m}`)}</button>)}
      </div>

      {(mode === 'video' || mode === 'audio') && (
        <div className="controls">
          <Field label={s('hours')} value={hours} onChange={setHours} />
          <Field label={s('minutes')} value={minutes} onChange={setMinutes} />
          <Field label={s('seconds')} value={secs} onChange={setSecs} />
        </div>
      )}
      {mode === 'video' && (
        <div className="controls">
          <label className="field"><span>{s('quality')}</span>
            <select value={quality} onChange={(e) => { setQuality(e.target.value); if (e.target.value) setMbps(e.target.value); }}>
              {VIDEO.map(([name, rate]) => <option key={name} value={rate}>{name}</option>)}
              <option value="">{s('custom')}</option>
            </select></label>
          <Field label={s('videoBitrate')} value={mbps} onChange={(v) => { setMbps(v); setQuality(VIDEO.find(([, r]) => r === v)?.[1] ?? ''); }} />
          <Field label={s('audioBitrate')} value={sound} onChange={setSound} />
        </div>
      )}
      {mode === 'audio' && (
        <div className="controls">
          <label className="field"><span>{s('audioFormat')}</span>
            <select value={format} onChange={(e) => setFormat(e.target.value)}>
              {AUDIO.map((r) => <option key={r} value={r}>{`MP3 / AAC ${r} kbps`}</option>)}
              <option value="wav">{s('wav')}</option>
            </select></label>
        </div>
      )}
      {mode === 'image' && (
        <div className="controls">
          <Field label={s('width')} value={width} onChange={setWidth} />
          <Field label={s('height')} value={height} onChange={setHeight} />
          <label className="field"><span>{s('colours')}</span>
            <select value={depth} onChange={(e) => setDepth(e.target.value)}>
              {/* s('depth.24') s('depth.32') s('depth.8') */}
              {['24', '32', '8'].map((d) => <option key={d} value={d}>{s(`depth.${d}`)}</option>)}
            </select></label>
        </div>
      )}
      {mode === 'files' && (
        <label className="field"><span>{s('chooseFiles')}</span>
          <input type="file" multiple onChange={(e) => setFiles(Array.from(e.target.files ?? [], (f) => ({ name: f.name, size: f.size })))} /></label>
      )}
      {mode === 'files' && files.length > 0 && (
        <ul className="file-sizes">{files.map((f, i) => <li key={i}><span>{f.name}</span> <strong>{sizeText(f.size)}</strong></li>)}</ul>
      )}

      <div className="calc-result" role="status" aria-live="polite" data-testid="fs-result">
        {bytes === null ? <span className="muted">{s(mode === 'files' ? 'needFiles' : 'needValues')}</span> : (
          <>
            <p>{s(mode === 'image' ? 'rawSize' : mode === 'files' ? 'totalSize' : 'estimatedSize')}</p>
            <p className="big-result" data-testid="fs-size">{sizeText(bytes)}</p>
            <p className="muted">{sizeText(bytes, true)} · {Math.round(bytes).toLocaleString('en-US')} B</p>
            {mode === 'image' && <p className="muted"><small>{s('jpgGuess', { size: sizeText(bytes / 10) })}</small></p>}
          </>
        )}
      </div>

      <div className="controls">
        <Field label={s('speed')} value={speed} onChange={setSpeed} />
      </div>
      {bytes !== null && link !== null && link > 0 && <p data-testid="fs-time">{s('transferTime', { time: clockText(transferSeconds(bytes, link)) })}</p>}
      <p className="muted"><small>{s('note')}</small></p>
    </section>
  );
}
