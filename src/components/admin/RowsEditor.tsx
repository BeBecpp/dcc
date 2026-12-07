"use client";
import { useState } from "react";
import { Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";

export type RowField = { key: string; label: string; placeholder?: string; required?: boolean; maxLength?: number };
type Row = Record<string, string> & { _id: string };

let rowSeq = 0;
const newId = () => `r${++rowSeq}`;

/** Edits an array of small objects (e.g. leadership role+name, stats label+value+source) as rows; serialises to a hidden JSON input. */
export function RowsEditor({ name, fields, initial, label, hint, addLabel = "Мөр нэмэх", max = 30 }: { name: string; fields: RowField[]; initial: Record<string, string>[]; label: string; hint?: string; addLabel?: string; max?: number }) {
  const [rows, setRows] = useState<Row[]>(() => initial.map((r) => ({ ...r, _id: newId() }) as Row));
  const payload = JSON.stringify(rows.map(({ _id, ...rest }) => { void _id; return rest; }));
  const update = (id: string, key: string, value: string) => setRows((rs) => rs.map((r) => (r._id === id ? ({ ...r, [key]: value } as Row) : r)));
  const move = (i: number, d: number) =>
    setRows((rs) => {
      const j = i + d;
      if (j < 0 || j >= rs.length) return rs;
      const copy = rs.slice();
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold text-ink">{label}</legend>
      {hint && <p className="text-sm text-ink-3">{hint}</p>}
      <input type="hidden" name={name} value={payload} />
      {rows.length === 0 && <p className="rounded-xl bg-paper-2 px-4 py-3 text-sm text-ink-3">Одоогоор мөр алга.</p>}
      <ol className="space-y-2">
        {rows.map((row, i) => (
          <li key={row._id} className="flex flex-col gap-2 rounded-2xl bg-paper-2/70 p-3 ring-1 ring-line sm:flex-row sm:items-end">
            {fields.map((f) => (
              <label key={f.key} className="flex flex-1 flex-col gap-1 text-xs font-semibold text-ink-3">
                {f.label}
                <input
                  className="field-input py-2 text-sm"
                  value={row[f.key] ?? ""}
                  placeholder={f.placeholder}
                  required={f.required}
                  maxLength={f.maxLength ?? 120}
                  onChange={(e) => update(row._id, f.key, e.target.value)}
                />
              </label>
            ))}
            <div className="flex gap-1">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="grid size-9 place-items-center rounded-lg text-ink-3 hover:bg-white disabled:opacity-30" aria-label="Дээш зөөх"><ArrowUp className="size-4" aria-hidden /></button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === rows.length - 1} className="grid size-9 place-items-center rounded-lg text-ink-3 hover:bg-white disabled:opacity-30" aria-label="Доош зөөх"><ArrowDown className="size-4" aria-hidden /></button>
              <button type="button" onClick={() => setRows((rs) => rs.filter((r) => r._id !== row._id))} className="grid size-9 place-items-center rounded-lg text-red-ink hover:bg-red/10" aria-label="Мөр устгах"><Trash2 className="size-4" aria-hidden /></button>
            </div>
          </li>
        ))}
      </ol>
      {rows.length < max && (
        <button
          type="button"
          onClick={() => setRows((rs) => [...rs, { ...Object.fromEntries(fields.map((f) => [f.key, ""])), _id: newId() } as Row])}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-line hover:ring-ink-3"
        >
          <Plus className="size-4" aria-hidden />
          {addLabel}
        </button>
      )}
    </fieldset>
  );
}
