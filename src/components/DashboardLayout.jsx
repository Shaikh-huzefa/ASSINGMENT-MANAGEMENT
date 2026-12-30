import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, ClipboardList, Upload, History, UserRound, Users, GraduationCap,
  BookOpen, BarChart3, Settings, Menu, X, Bell, Search, LogOut, ChevronDown,
  PlusCircle, ClipboardCheck, Building2, FileText, Clock3
} from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

const navByRole = {
  student: [
    ['Dashboard', 'dashboard', LayoutDashboard], ['My Assignments', 'assignments', ClipboardList],
    ['Submit Assignment', 'submit', Upload], ['Submission History', 'history', History], ['Notes', 'notes', FileText], ['Profile', 'profile', UserRound],
  ],
  teacher: [
    ['Dashboard', 'dashboard', LayoutDashboard], ['Create Assignment', 'create', PlusCircle],
    ['Manage Assignments', 'assignments', ClipboardList], ['Student Submissions', 'submissions', Upload],
    ['Pending Reviews', 'pending', Clock3], ['Checked Assignments', 'checked', ClipboardCheck],
    ['Evaluate', 'evaluate', ClipboardCheck], ['Notes', 'notes', FileText], ['Profile', 'profile', UserRound],
  ],
  admin: [
    ['Dashboard', 'dashboard', LayoutDashboard], ['Students', 'students', GraduationCap],
    ['Teachers', 'teachers', Users], ['Classes', 'classes', Building2],
    ['Subjects', 'subjects', BookOpen], ['Reports & Analytics', 'reports', BarChart3], ['Settings', 'settings', Settings],
  ],
}

export default function DashboardLayout({ role, children }) {
  const [open, setOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [notificationOpen, setNotificationOpen] = useState(false)
  const { data, user, logout, notify } = useApp()
  const navigate = useNavigate()

  const signOut = () => {
    logout()
    notify('Logged out successfully')
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="flex h-16 items-center justify-between px-5">
          <button onClick={() => navigate(`/${role}`)} className="flex items-center gap-2 text-white">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-500"><ClipboardCheck size={20} /></span>
            <span className="text-lg font-bold">AssignHub</span>
          </button>
          <button className="text-slate-400 lg:hidden" onClick={() => setOpen(false)}><X size={22} /></button>
        </div>
        <nav className="mt-5 space-y-1 px-3">
          {navByRole[role].map(([label, tab, Icon]) => (
            <NavLink key={tab} to={`/${role}/${tab}`} onClick={() => setOpen(false)}
              className={({ isActive }) => `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}>
              <Icon size={18} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="absolute bottom-5 left-3 right-3">
          <button onClick={signOut} className="sidebar-link w-full text-left"><LogOut size={18} /><span>Logout</span></button>
        </div>
      </aside>
      {open && <button aria-label="Close navigation" className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:px-7">
          <button className="rounded-lg border border-slate-200 p-2 lg:hidden" onClick={() => setOpen(true)}><Menu size={20} /></button>
          <div className="hidden items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 md:flex">
            <Search size={16} className="text-slate-400" />
            <input className="w-56 bg-transparent text-sm outline-none" placeholder="Search anything..." />
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <button onClick={()=>setNotificationOpen(!notificationOpen)} className="relative rounded-lg border border-slate-200 p-2 text-slate-500" aria-label="Notifications">
                <Bell size={18} /><span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-red-500" />
              </button>
              {notificationOpen && <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                <p className="px-3 py-2 text-xs font-bold uppercase tracking-wide text-slate-500">Notifications</p>
                <div className="max-h-72 space-y-1 overflow-auto">
                  {(data.notifications||[]).filter(n=>n.targetUserId===user?.id||n.role===role).slice(-6).reverse().map(n=><div key={n.id} className="rounded-lg bg-slate-50 px-3 py-3"><p className="text-sm text-slate-700">{n.text}</p>{n.date&&<p className="mt-1 text-xs text-slate-400">{new Date(n.date).toLocaleString()}</p>}</div>)}
                  {!(data.notifications||[]).some(n=>n.targetUserId===user?.id || (n.role===role && !n.targetUserId))&&<p className="px-3 py-5 text-center text-sm text-slate-400">No new notifications</p>}
                </div>
              </div>}
            </div>
            <div className="relative">
              <button onClick={() => setMenuOpen(!menuOpen)} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">{user?.name?.charAt(0)}</span>
                <span className="hidden text-left sm:block"><b className="block text-xs">{user?.name}</b><small className="text-slate-500 capitalize">{role}</small></span>
                <ChevronDown size={15} className="text-slate-400" />
              </button>
              {menuOpen && <div className="absolute right-0 mt-2 w-44 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                <button onClick={() => navigate(`/${role}/profile`)} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-50">View profile</button>
                <button onClick={signOut} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50">Logout</button>
              </div>}
            </div>
          </div>
        </header>
        <main className="p-4 md:p-7">{children}</main>
      </div>
    </div>
  )
}
