'use client';

import { useState } from 'react';
import { combinedGpa, GRADES, gpa, neededOnFinal } from '@/lib/calc/gpa';
import { Card, Field, num } from './CalcParts';

type Row = { id: number; name: string; grade: string; credits: string };
let nextId = 4;

export function GpaCalculator() {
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
      <Card title="GPA calculator">
        <div className="gpa-rows">
          {rows.map((r, i) => (
            <div className="gpa-row" key={r.id}>
              <label className="field"><span>Course {i + 1}</span><input type="text" value={r.name} onChange={(e) => set(r.id, { name: e.target.value })} aria-label={`Course ${i + 1} name`} /></label>
              <label className="field"><span>Grade</span>
                <select value={r.grade} onChange={(e) => set(r.id, { grade: e.target.value })} aria-label={`Course ${i + 1} grade`}>{GRADES.map((g) => <option key={g}>{g}</option>)}</select>
              </label>
              <Field label="Credits" value={r.credits} onChange={(v) => set(r.id, { credits: v })} />
              <button type="button" className="btn btn-quiet" onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))} disabled={rows.length === 1} aria-label={`Remove course ${i + 1}`}>Remove</button>
            </div>
          ))}
        </div>
        <div className="actions"><button type="button" className="btn" onClick={() => setRows((rs) => [...rs, { id: nextId++, name: `Course ${rs.length + 1}`, grade: 'A', credits: '3' }])} disabled={rows.length >= 20}>Add a course</button></div>
        <details>
          <summary>Add to a GPA you already have</summary>
          <div className="controls">
            <Field label="Current GPA" value={curGpa} onChange={setCurGpa} />
            <Field label="Credits so far" value={curCredits} onChange={setCurCredits} />
          </div>
        </details>
        <dl className="result-list" role="status" aria-live="polite">
          <div><dt>GPA for these courses</dt><dd data-testid="gpa-sem"><strong>{sem ? sem.gpa.toFixed(2) : '—'}</strong></dd></div>
          <div><dt>Credits counted</dt><dd>{sem ? sem.credits : 0}</dd></div>
          {overall !== null && <div><dt>New overall GPA</dt><dd data-testid="gpa-overall"><strong>{overall.toFixed(2)}</strong></dd></div>}
        </dl>
        <p className="muted"><small>Uses the common US 4.0 scale (A = 4.0, A- = 3.7, B+ = 3.3 and so on). Your school may use a different scale.</small></p>
      </Card>
      <Card title="Final grade calculator">
        <div className="controls">
          <Field label="Current grade (%)" value={current} onChange={setCurrent} />
          <Field label="Grade you want (%)" value={target} onChange={setTarget} />
          <Field label="Final exam is worth (%)" value={weight} onChange={setWeight} />
        </div>
        <p className="calc-result" role="status" aria-live="polite" data-testid="final-need">
          {need === null ? <span className="muted">Enter all three numbers. The exam weight must be above 0 and at most 100.</span>
            : need > 100 ? <>You would need <strong>{need}%</strong> on the final. That is above 100%, so this grade is out of reach unless extra credit is offered.</>
            : need <= 0 ? <>You already have enough. Even a <strong>0%</strong> on the final keeps you at or above your target.</>
            : <>You need <strong>{need}%</strong> on the final exam.</>}
        </p>
      </Card>
    </div>
  );
}
