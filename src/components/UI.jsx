import { X } from 'lucide-react'

export function PageHeader({ title, description, action }) {
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div><h1 className="text-2xl font-bold text-slate-900">{title}</h1>{description && <p className="mt-1 text-sm text-slate-500">{description}</p>}</div>
    {action}
  </div>
}

export function StatCard({ label, value, icon: Icon, tone = 'blue', note }) {
  const tones = { blue: 'bg-blue-50 text-blue-600', green: 'bg-emerald-50 text-emerald-600', amber: 'bg-amber-50 text-amber-600', purple: 'bg-violet-50 text-violet-600', red: 'bg-red-50 text-red-600' }
  return <div className="card flex items-center gap-4 p-5">
    {Icon && <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${tones[tone]}`}><Icon size={22} /></span>}
    <div><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>{note && <p className="mt-1 text-xs text-slate-400">{note}</p>}</div>
  </div>
}

export function Modal({ open, title, onClose, children, width = 'max-w-xl' }) {
  if (!open) return null
  return <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4" role="dialog" aria-modal="true">
    <div className={`max-h-[90vh] w-full ${width} overflow-auto rounded-2xl bg-white shadow-2xl`}>
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4"><h2 className="text-lg font-bold">{title}</h2><button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={20} /></button></div>
      <div className="p-6">{children}</div>
    </div>
  </div>
}

export function Badge({ children, tone = 'blue' }) {
  const tones = { blue: 'bg-blue-50 text-blue-700', green: 'bg-emerald-50 text-emerald-700', amber: 'bg-amber-50 text-amber-700', red: 'bg-red-50 text-red-700', slate: 'bg-slate-100 text-slate-700', purple: 'bg-violet-50 text-violet-700' }
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span>
}

export function EmptyState({ title, description }) {
  return <div className="py-14 text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-slate-100 text-2xl">📭</div><h3 className="mt-4 font-semibold">{title}</h3><p className="mt-1 text-sm text-slate-500">{description}</p></div>
}
