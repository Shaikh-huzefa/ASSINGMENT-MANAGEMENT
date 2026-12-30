import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, ClipboardCheck, GraduationCap, ShieldCheck, CheckCircle2, Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

function PublicNav() {
  return <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-white/95 backdrop-blur">
    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
      <Link to="/" className="flex items-center gap-2 text-slate-900"><span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600 text-white"><ClipboardCheck size={20} /></span><span className="text-xl font-bold">AssignHub</span></Link>
      <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
        <Link className="hover:text-blue-600" to="/about">About</Link><Link className="hover:text-blue-600" to="/features">Features</Link><Link className="hover:text-blue-600" to="/contact">Contact</Link>
      </nav>
      <Link to="/login" className="btn-primary px-4 py-2">Sign in <ArrowRight size={16} /></Link>
    </div>
  </header>
}

function Footer() {
  return <footer className="border-t border-slate-200 bg-white py-10"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 text-sm text-slate-500">
    <div className="flex items-center gap-2 font-bold text-slate-900"><span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-600 text-white"><ClipboardCheck size={17} /></span>AssignHub</div>
    <p>© 2026 AssignHub. Built for modern education.</p>
  </div></footer>
}

function Home() {
  return <>
    <PublicNav />
    <main className="overflow-hidden pt-16">
      <section className="relative bg-slate-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,rgba(37,99,235,.35),transparent_35%)]" />
        <div className="relative mx-auto grid min-h-[600px] max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-[1.05fr_.95fr]">
          <div>
            <span className="inline-flex rounded-full border border-blue-400/30 bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-300">Assignment management, simplified</span>
            <h1 className="mt-6 max-w-2xl text-5xl font-bold leading-[1.08] tracking-tight md:text-6xl">Give every assignment a clear path.</h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">AssignHub brings students, teachers and administrators together in one modern workspace built for effortless learning.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Link to="/login" className="btn-primary px-6 py-3">Get started <ArrowRight size={18} /></Link><Link to="/features" className="rounded-xl border border-slate-700 px-6 py-3 font-semibold hover:bg-white/5">Explore features</Link></div>
            <div className="mt-10 flex gap-8 text-sm text-slate-300"><span><b className="block text-xl text-white">12k+</b>Active learners</span><span><b className="block text-xl text-white">98%</b>On-time delivery</span><span><b className="block text-xl text-white">4.9/5</b>Admin rating</span></div>
          </div>
          <div className="relative hidden lg:block">
            <div className="absolute -left-8 top-16 h-40 w-40 rounded-full bg-blue-500/20 blur-3xl" />
            <div className="relative rounded-3xl border border-white/10 bg-slate-900/80 p-5 shadow-2xl">
              <div className="mb-5 flex items-center justify-between"><div><p className="text-xs text-slate-400">Welcome back</p><h3 className="mt-1 font-bold">Aarav Sharma</h3></div><span className="grid h-10 w-10 place-items-center rounded-full bg-blue-500">AS</span></div>
              <div className="grid grid-cols-3 gap-3">{[['12','Assignments'],['8','Submitted'],['4','Pending']].map(([n,l]) => <div key={l} className="rounded-2xl bg-slate-800 p-4"><b className="text-xl">{n}</b><p className="mt-1 text-xs text-slate-400">{l}</p></div>)}</div>
              <div className="mt-4 rounded-2xl bg-white p-5 text-slate-900"><div className="flex items-center justify-between"><div><p className="text-xs text-slate-400">Upcoming deadline</p><b>Quadratic Equations</b></div><span className="rounded-lg bg-amber-50 px-2 py-1 text-xs font-bold text-amber-700">Jan 05</span></div><div className="mt-4 h-2 rounded-full bg-slate-100"><div className="h-2 w-3/4 rounded-full bg-blue-600" /></div></div>
            </div>
          </div>
        </div>
      </section>
      <section className="bg-white py-20"><div className="mx-auto max-w-7xl px-5">
        <div className="mx-auto max-w-2xl text-center"><p className="text-sm font-bold text-blue-600">Built for every role</p><h2 className="mt-3 text-3xl font-bold md:text-4xl">One platform. Three powerful experiences.</h2></div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">{[
          [GraduationCap,'For Students','Track deadlines, submit work and view feedback from one clear dashboard.','blue'],
          [ClipboardCheck,'For Teachers','Create assignments, review submissions and grade with confidence.','emerald'],
          [ShieldCheck,'For Administrators','Manage accounts, classes and academic performance at scale.','violet'],
        ].map(([Icon,title,text,tone]) => <div key={title} className="card p-7"><span className={`grid h-12 w-12 place-items-center rounded-xl ${tone === 'blue' ? 'bg-blue-50 text-blue-600' : tone === 'emerald' ? 'bg-emerald-50 text-emerald-600' : 'bg-violet-50 text-violet-600'}`}><Icon /></span><h3 className="mt-5 text-xl font-bold">{title}</h3><p className="mt-3 leading-7 text-slate-500">{text}</p></div>)}</div>
      </div></section>
    </main>
    <Footer />
  </>
}

function SimplePage({ page }) {
  const content = {
    about: ['About AssignHub', 'A focused platform for better academic workflows.', 'We help schools and colleges replace scattered files and spreadsheets with a clear, unified assignment experience.'],
    features: ['Powerful by design', 'Everything an academic team needs.', 'Role-based dashboards, assignment workflows, submissions, grading, analytics and institutional settings.'],
  }
  const [title, subtitle, text] = content[page] || content.about
  return <><PublicNav /><main className="min-h-[70vh] pt-16"><section className="bg-slate-950 px-5 py-20 text-white"><div className="mx-auto max-w-7xl"><p className="text-sm font-bold text-blue-400">{title}</p><h1 className="mt-3 max-w-3xl text-4xl font-bold md:text-5xl">{subtitle}</h1></div></section><section className="mx-auto max-w-7xl px-5 py-16"><div className="grid gap-6 md:grid-cols-3">{[
    ['Assignment workflows', text], ['Submission tracking','Students submit work securely for local demonstration and teachers evaluate it.'], ['Actionable insights','Monitor grades and academic performance through intuitive reports.']
  ].map(([h,t]) => <div className="card p-7" key={h}><CheckCircle2 className="text-blue-600" /><h2 className="mt-4 text-xl font-bold">{h}</h2><p className="mt-3 leading-7 text-slate-500">{t}</p></div>)}</div></section></main><Footer /></>
}

function Contact() {
  const { notify } = useApp()
  const [sent, setSent] = useState(false)
  return <><PublicNav /><main className="min-h-[70vh] pt-16"><section className="mx-auto max-w-5xl px-5 py-16"><div className="mb-10 text-center"><p className="font-bold text-blue-600">Contact us</p><h1 className="mt-3 text-4xl font-bold">How can we help?</h1></div><form className="card mx-auto max-w-xl p-6" onSubmit={(e) => { e.preventDefault(); setSent(true); notify('Message sent successfully') }}>
    <div className="grid gap-4 sm:grid-cols-2"><label className="field">Name<input required placeholder="Your name" /></label><label className="field">Email<input required type="email" placeholder="you@school.edu" /></label></div><label className="field mt-4">Message<textarea required rows="5" placeholder="Tell us how we can help..." /></label>
    <button className="btn-primary mt-5 w-full py-3" type="submit">Send message <ArrowRight size={17} /></button>{sent && <p className="mt-4 text-center text-sm text-emerald-600">Thank you. We’ll be in touch soon.</p>}
  </form></section></main><Footer /></>
}

function Login() {
  const { login, user } = useApp()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  if (user) return <Navigate to={`/${user.role}`} replace />
  const submit = (e) => {
    e.preventDefault()
    const result = login(email, password)
    if (!result.ok) setError(result.message)
    else navigate(`/${result.role}`)
  }
  return <main className="grid min-h-screen lg:grid-cols-[1fr_480px]">
    <section className="hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
      <Link to="/" className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600"><ClipboardCheck size={20} /></span><b className="text-lg">AssignHub</b></Link>
      <div><h1 className="max-w-xl text-5xl font-bold">Assignments, submissions and success — all in sync.</h1><p className="mt-5 max-w-lg text-lg text-slate-400">A modern workspace for students and educators.</p></div>
      <p className="text-sm text-slate-500">© 2026 AssignHub</p>
    </section>
    <section className="flex items-center justify-center bg-white px-5 py-10">
      <div className="w-full max-w-sm"><Link to="/" className="mb-10 flex items-center gap-2 text-slate-900 lg:hidden"><span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600 text-white"><ClipboardCheck size={20} /></span><b>AssignHub</b></Link>
        <p className="text-sm font-bold text-blue-600">Welcome back</p><h1 className="mt-2 text-3xl font-bold">Sign in to your account</h1>
        <form className="mt-8 space-y-4" onSubmit={submit}>
          {error && <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
          <label className="field">Email address<div className="relative"><Mail className="absolute left-3 top-3 text-slate-400" size={18} /><input required className="pl-10" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@school.edu" type="email" /></div></label>
          <label className="field">Password<div className="relative"><Lock className="absolute left-3 top-3 text-slate-400" size={18} /><input required className="pl-10 pr-10" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" type={show ? 'text' : 'password'} /><button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-3 text-slate-400">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
          <div className="flex items-center justify-between text-sm"><label className="flex items-center gap-2"><input type="checkbox" /> Remember me</label><Link to="/forgot-password" className="font-semibold text-blue-600">Forgot password?</Link></div>
          <button className="btn-primary w-full py-3" type="submit">Sign in <ArrowRight size={17} /></button>
        </form>
        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Demo accounts</p><div className="space-y-1 text-xs text-slate-600"><button onClick={() => { setEmail('admin@assignhub.com'); setPassword('Admin@123') }} className="block hover:text-blue-600">Admin · admin@assignhub.com / Admin@123</button><button onClick={() => { setEmail('teacher@assignhub.com'); setPassword('Teacher@123') }} className="block hover:text-blue-600">Teacher · teacher@assignhub.com / Teacher@123</button><button onClick={() => { setEmail('student@assignhub.com'); setPassword('Student@123') }} className="block hover:text-blue-600">Student · student@assignhub.com / Student@123</button></div></div>
      </div>
    </section>
  </main>
}

function Forgot() {
  const { notify } = useApp()
  return <main className="grid min-h-screen place-items-center bg-slate-50 px-5"><form onSubmit={(e) => { e.preventDefault(); notify('If this email exists, reset instructions were sent.') }} className="card w-full max-w-md p-7">
    <h1 className="text-2xl font-bold">Reset your password</h1><p className="mt-2 text-sm text-slate-500">Enter your email and we’ll prepare reset instructions.</p>
    <label className="field mt-6">Email address<input required type="email" placeholder="you@school.edu" /></label><button className="btn-primary mt-5 w-full py-3">Send reset link</button><Link to="/login" className="mt-4 block text-center text-sm font-semibold text-blue-600">Back to login</Link>
  </form></main>
}

export default function PublicPages({ page }) {
  if (page === 'home') return <Home />
  if (page === 'about' || page === 'features') return <SimplePage page={page} />
  if (page === 'contact') return <Contact />
  if (page === 'login') return <Login />
  if (page === 'forgot') return <Forgot />
  if (page === 'unauthorized') return <main className="grid min-h-screen place-items-center bg-slate-50 px-5 text-center"><div><p className="text-7xl font-bold text-slate-200">403</p><h1 className="mt-3 text-3xl font-bold">Unauthorized access</h1><p className="mt-3 text-slate-500">You do not have permission to view this page.</p><Link to="/" className="btn-primary mt-6 px-5 py-3">Return home</Link></div></main>
  return <main className="grid min-h-screen place-items-center bg-slate-50 px-5 text-center"><div><p className="text-7xl font-bold text-slate-200">404</p><h1 className="mt-3 text-3xl font-bold">Page not found</h1><Link to="/" className="btn-primary mt-6 px-5 py-3">Go home</Link></div></main>
}
