'use client';

import { useState } from 'react';
import { combinedGpa, GRADES, gpa, neededOnFinal } from '@/lib/calc/gpa';
import { useScreen } from '@/i18n/Screen';
import { Card, Field, num } from './CalcParts';

type Row = { id: number; name: string; grade: string; credits: string };
let nextId = 4;

export function GpaCalculator() {
  const { s } = useScreen();
  // s('final.outOfReach') s('final.enough') s('final.need')
  const bold = (key: string, vars: Record<string, string>, strong: string) => {
    const [a, b] = s(key, { ...vars, [strong]: '\u0000' }).split('\u0000');
    return [a, <strong key="b">{vars[strong]}</strong>, b];
  };
  const [rows, setRows] = useState<Row[]>([
    { id: 1, name: 'Course 1', grade: 'A', credits: '3' },
    { id: 2, name: 'Course 2', grade: 'B+', credits: '4' },
    { id: 3, name: 'Course 3', grade: 'A-', credits: '3' },
  ]);
  const [curGpa, setCurGpa] = useState('');
  const [curCredits, setCurCredits] = useState('');
  const [current, setCurrent] = useState('82');
  const [target, setTarget] = useState('85');
  const [weight, setWeight] = useState('30');

  const set = (id: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const courses = rows.map((r) => ({ grade: r.grade, credits: num(r.credits) ?? 0 }));
  const sem = gpa(courses);
  const cg = num(curGpa), cc = num(curCredits);
  const overall = cg !== null && cc !== null && cc >= 0 && cg >= 0 && cg <= 4.3 ? combinedGpa(cg, cc, courses) : null;

  const cu = num(current), ta = num(target), w = num(weight);
  const need = cu !== null && ta !== null && w !== null ? neededOnFinal(cu, ta, w) : null;

  return (
    <div className="calc-grid">
      <Card title={s('gpa.title')}>
        <div className="gpa-rows">
          {rows.map((r, i) => (
            <div className="gpa-row" key={r.id}>
              <label className="field"><span>{s('gpa.courseLabel', { n: i + 1 })}</span><input type="text" value={r.name} onChange={(e) => set(r.id, { name: e.target.value })} aria-label={s('gpa.courseName', { n: i + 1 })} /></label>
              <label className="field"><span>{s('gpa.grade')}</span>
                <select value={r.grade} onChange={(e) => set(r.id, { grade: e.target.value })} aria-label={s('gpa.courseGrade', { n: i + 1 })}>{GRADES.map((g) => <option key={g}>{g}</option>)}</select>
              </label>
              <Field label={s('gpa.credits')} value={r.credits} onChange={(v) => set(r.id, { credits: v })} />
              <button type="button" className="btn btn-quiet" onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))} disabled={rows.length === 1} aria-label={s('gpa.courseRemove', { n: i + 1 })}>{s('common.remove')}</button>
            </div>
          ))}
        </div>
        <div className="actions"><button type="button" className="btn" onClick={() => setRows((rs) => [...rs, { id: nextId++, name: `Course ${rs.length + 1}`, grade: 'A', credits: '3' }])} disabled={rows.length >= 20}>{s('gpa.addCourse')}</button></div>
        <details>
          <summary>{s('gpa.addExisting')}</summary>
          <div className="controls">
            <Field label={s('gpa.currentGpa')} value={curGpa} onChange={setCurGpa} />
            <Field label={s('gpa.creditsSoFar')} value={curCredits} onChange={setCurCredits} />
          </div>
        </details>
        <dl className="result-list" aria-live="polite" aria-atomic="true">
          <div><dt>{s('gpa.resultSem')}</dt><dd data-testid="gpa-sem"><strong>{sem ? sem.gpa.toFixed(2) : '—'}</strong></dd></div>
          <div><dt>{s('gpa.resultCredits')}</dt><dd>{sem ? sem.credits : 0}</dd></div>
          {overall !== null && <div><dt>{s('gpa.resultOverall')}</dt><dd data-testid="gpa-overall"><strong>{overall.toFixed(2)}</strong></dd></div>}
        </dl>
        <p className="muted"><small>{s('gpa.scaleNote')}</small></p>
      </Card>
      <Card title={s('final.title')}>
        <div className="controls">
          <Field label={s('final.current')} value={current} onChange={setCurrent} />
          <Field label={s('final.target')} value={target} onChange={setTarget} />
          <Field label={s('final.weight')} value={weight} onChange={setWeight} />
        </div>
        <p className="calc-result" role="status" aria-live="polite" data-testid="final-need">
          {need === null ? <span className="muted">{s('final.enterAll')}</span>
            : need > 100 ? <>{bold('final.outOfReach', { need: `${need}%` }, 'need')}</>
            : need <= 0 ? <>{bold('final.enough', { zero: '0%' }, 'zero')}</>
            : <>{bold('final.need', { need: `${need}%` }, 'need')}</>}
        </p>
      </Card>
    </div>
  );
}
