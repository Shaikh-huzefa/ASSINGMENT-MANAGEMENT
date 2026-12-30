import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { CalendarDays, CheckCircle2, Clock3, FileText, Upload, AlertTriangle, Search, Download } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'
import { Badge, EmptyState, Modal, PageHeader, StatCard } from '../components/UI.jsx'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

function statusForAssignment(a, submission) {
  if (submission?.checkingStatus === 'Checked' || submission?.status === 'Graded') return 'Graded'
  if (submission?.checkingStatus === 'Returned') return 'Returned'
  if (submission) return submission.submissionStatus || submission.status || 'Submitted'
  if (new Date(a.dueDate) < new Date()) return 'Late'
  return 'Pending'
}

function downloadFile(file) {
  if (!file?.fileData) {
    window.alert(`No uploaded file is stored for ${file?.fileName || 'this item'}.`)
    return
  }
  const link = document.createElement('a')
  link.href = file.fileData
  link.download = file.fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
}

function StudentDashboard() {
  const { data, user } = useApp()
  const published = data.assignments.filter((a) => a.status === 'Published' && a.class === user.class && (!a.section || a.section === user.section))
  const submissions = data.submissions.filter((s) => s.studentId === user.id)
  const late = published.filter((a) => !submissions.find((s) => s.assignmentId === a.id) && new Date(a.dueDate) < new Date()).length
  const graded = submissions.filter((s) => s.checkingStatus === 'Checked' || s.status === 'Graded').length
  const chart = [
    { name: 'Submitted', value: submissions.length },
    { name: 'Pending', value: Math.max(published.length - submissions.length, 0) },
    { name: 'Graded', value: graded },
  ]
  return <>
    <PageHeader title={`Welcome back, ${user.name}`} description={`Student ID: ${user.id}`} />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Total assignments" value={published.length} icon={FileText} />
      <StatCard label="Pending" value={published.length - submissions.length} icon={Clock3} tone="amber" />
      <StatCard label="Submitted" value={submissions.length} icon={CheckCircle2} tone="green" />
      <StatCard label="Late" value={late} icon={AlertTriangle} tone="red" />
    </div>
    <div className="mt-5 grid gap-5 xl:grid-cols-[1.4fr_.8fr]">
      <div className="card p-5"><div className="mb-5 flex items-center justify-between"><div><h2 className="font-bold">Performance overview</h2><p className="text-sm text-slate-500">Assignment progress</p></div><Badge tone="green">{graded} graded</Badge></div>
        <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={chart}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="value" fill="#2563eb" radius={[6,6,0,0]} /></BarChart></ResponsiveContainer></div>
      </div>
      <div className="card p-5"><h2 className="font-bold">Upcoming deadlines</h2><div className="mt-4 space-y-3">{published.filter((a) => !submissions.find((s) => s.assignmentId === a.id)).slice(0,4).map((a) => <div key={a.id} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3"><span className="grid h-10 w-10 place-items-center rounded-lg bg-blue-100 text-blue-600"><CalendarDays size={18} /></span><div className="min-w-0"><p className="truncate text-sm font-semibold">{a.title}</p><p className="text-xs text-slate-500">Due {a.dueDate}</p></div></div>)}</div></div>
    </div>
  </>
}

function Assignments() {
  const { data, user } = useApp()
  const [search, setSearch] = useState('')
  const [subject, setSubject] = useState('All')
  const [status, setStatus] = useState('All')
  const [sort, setSort] = useState('asc')
  const [selected, setSelected] = useState(null)
  const rows = useMemo(() => data.assignments.filter((a) => a.status === 'Published' && a.class === user.class && (!a.section || a.section === user.section)).filter((a) =>
    `${a.title} ${a.teacherName}`.toLowerCase().includes(search.toLowerCase()) &&
    (subject === 'All' || a.subject === subject) &&
    (status === 'All' || statusForAssignment(a, data.submissions.find((s) => s.assignmentId === a.id && s.studentId === user.id)) === status)
  ).sort((a,b) => sort === 'asc' ? new Date(a.dueDate)-new Date(b.dueDate) : new Date(b.dueDate)-new Date(a.dueDate)), [data, search, subject, status, sort, user.id, user.class, user.section])

  return <>
    <PageHeader title="My Assignments" description="View and manage all assigned work" />
    <div className="card mb-5 grid gap-3 p-4 md:grid-cols-4">
      <div className="relative md:col-span-1"><Search className="absolute left-3 top-3 text-slate-400" size={17} /><input className="input pl-9" value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search assignments" /></div>
      <select className="input" value={subject} onChange={(e)=>setSubject(e.target.value)}><option>All</option>{[...new Set(data.assignments.map(a=>a.subject))].map(s=><option key={s}>{s}</option>)}</select>
      <select className="input" value={status} onChange={(e)=>setStatus(e.target.value)}>{['All','Pending','Submitted','Late','Graded'].map(s=><option key={s}>{s}</option>)}</select>
      <select className="input" value={sort} onChange={(e)=>setSort(e.target.value)}><option value="asc">Deadline: earliest</option><option value="desc">Deadline: latest</option></select>
    </div>
    <div className="card overflow-hidden"><div className="overflow-x-auto"><table className="table"><thead><tr><th>Assignment</th><th>Subject</th><th>Teacher</th><th>Due date</th><th>Marks</th><th>Status</th><th /></tr></thead><tbody>{rows.map(a=>{const sub=data.submissions.find(s=>s.assignmentId===a.id&&s.studentId===user.id); const st=statusForAssignment(a,sub); return <tr key={a.id}><td><b>{a.title}</b><p className="mt-1 text-xs text-slate-400">{a.id}</p></td><td>{a.subject}</td><td>{a.teacherName}</td><td>{a.dueDate}</td><td>{a.maxMarks}</td><td><Badge tone={st==='Graded'||st==='Submitted'?'green':st==='Late'?'red':'amber'}>{st}</Badge></td><td><button onClick={()=>setSelected(a)} className="text-sm font-semibold text-blue-600">View</button></td></tr>})}</tbody></table></div>{!rows.length&&<EmptyState title="No assignments found" description="Try changing your search or filters." />}</div>
    <Modal open={!!selected} title="Assignment details" onClose={()=>setSelected(null)}>
      {selected&&<div className="space-y-4 text-sm"><div><p className="text-xs text-slate-400">Assignment</p><h3 className="mt-1 text-lg font-bold">{selected.title}</h3></div><p className="leading-7 text-slate-600">{selected.description}</p><div className="rounded-xl bg-slate-50 p-4"><p className="font-semibold">Instructions</p><p className="mt-2 text-slate-600">{selected.instructions}</p></div><div className="grid grid-cols-2 gap-4"><div><p className="text-xs text-slate-400">Subject</p><b>{selected.subject}</b></div><div><p className="text-xs text-slate-400">Maximum marks</p><b>{selected.maxMarks}</b></div><div><p className="text-xs text-slate-400">Published</p><b>{selected.publishDate}</b></div><div><p className="text-xs text-slate-400">Deadline</p><b>{selected.dueDate}</b></div></div><button onClick={()=>window.alert('Demo attachment: assignment_attachment.pdf')} className="btn-secondary w-full py-2.5"><Download size={17}/> Download attachment</button></div>}
    </Modal>
  </>
}

function SubmitAssignment() {
  const { data, user, updateData, uniqueId, notify } = useApp()
  const [assignmentId, setAssignmentId] = useState('')
  const [file, setFile] = useState(null)
  const [comments, setComments] = useState('')
  const [error, setError] = useState('')
  const available = data.assignments.filter(a=>{
    if(a.status!=='Published'||a.class!==user.class|| (a.section&&a.section!==user.section)) return false
    const existing=data.submissions.find(s=>s.assignmentId===a.id&&s.studentId===user.id)
    return !existing || existing.checkingStatus==='Returned'
  })
  const submit = (e) => {
    e.preventDefault()
    setError('')
    if (!assignmentId || !file) { setError('Select an assignment and choose a file.'); return }
    const allowed = ['pdf','doc','docx','ppt','pptx','zip','jpg','jpeg','png','webp']
    const ext = file.name.split('.').pop().toLowerCase()
    if (!allowed.includes(ext)) { setError('Only PDF, DOC, DOCX, PPT, PPTX, ZIP or image files are allowed.'); return }
    if (file.size > 10*1024*1024) { setError('File size must not exceed 10 MB.'); return }
    const assignment = data.assignments.find(a=>a.id===assignmentId)
    const reader = new FileReader()
    reader.onload = () => {
      const now=new Date()
      const existing=data.submissions.find(s=>s.assignmentId===assignmentId&&s.studentId===user.id)
      const submissionId=existing?.submissionId||existing?.id||uniqueId('SUB','submissions')
      const previousSubmissions=[...(existing?.previousSubmissions||[])]
      if(existing) previousSubmissions.push({
        submissionId: existing.submissionId||existing.id,
        submittedFileName: existing.submittedFileName||existing.fileName||'',
        submittedFileData: existing.submittedFileData||existing.fileData||'',
        submissionDate: existing.submissionDate||'',
        submissionTime: existing.submissionTime||'',
      })
      const submission = {
        submissionId,id:submissionId,assignmentId,assignmentTitle:assignment.title,
        studentId:user.id,studentName:user.name,studentClass:user.class,section:user.section,department:user.department||'',
        teacherId:assignment.teacherId,teacherName:assignment.teacherName,
        classId:assignment.classId||'',subjectId:assignment.subjectId||'',subject:assignment.subject,
        submissionDate:now.toISOString().slice(0,10),submissionTime:now.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}),
        dueDate:assignment.dueDate,
        submittedFileName:file.name,submittedFileType:file.type,submittedFileData:reader.result,submittedFileSize:`${(file.size/1024/1024).toFixed(2)} MB`,
        fileName:file.name,fileType:file.type,fileData:reader.result,fileSize:`${(file.size/1024/1024).toFixed(2)} MB`,
        studentComments:comments,comments,
        submissionStatus:now>new Date(assignment.dueDate+'T23:59:59')?'Late':'Submitted',
        status:now>new Date(assignment.dueDate+'T23:59:59')?'Late':'Submitted',
        checkingStatus:'Pending Review',marksObtained:null,marks:null,maximumMarks:assignment.maxMarks,teacherFeedback:'',feedback:'',evaluationDate:'',
        resubmissionReason:'',previousSubmissions,
      }
      const next=existing?data.submissions.map(s=>(s.submissionId||s.id)===(existing.submissionId||existing.id)?submission:s):[...data.submissions,submission]
      updateData('submissions',next)
      updateData('notifications',[...(data.notifications||[]),{
        id:Date.now(),targetUserId:assignment.teacherId,
        text:`${user.name} submitted ${assignment.title}${submission.submissionStatus==='Late'?' late':''}.`,
        type:submission.submissionStatus==='Late'?'late_submission':'submission',
        date:now.toISOString(),
      }])
      notify('Assignment submitted successfully')
      setAssignmentId(''); setFile(null); setComments('')
    }
    reader.onerror = () => setError('Unable to read the selected file.')
    reader.readAsDataURL(file)
  }
  return <><PageHeader title="Submit Assignment" description="Upload your completed work" /><form onSubmit={submit} className="card max-w-3xl p-6">
    {error&&<div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
    <label className="field">Assignment<select required value={assignmentId} onChange={e=>setAssignmentId(e.target.value)}><option value="">Select assignment</option>{available.map(a=><option value={a.id} key={a.id}>{a.title}</option>)}</select></label>
    <label className="field mt-5">Upload file<div className="mt-2 rounded-xl border-2 border-dashed border-slate-200 p-8 text-center"><Upload className="mx-auto text-blue-500" /><p className="mt-2 text-sm font-semibold">Choose a PDF, document, presentation, ZIP or image</p><p className="mt-1 text-xs text-slate-400">PDF, DOC, DOCX, PPT, PPTX, ZIP, JPG, PNG or WEBP · Maximum 10 MB</p><input required={!file} className="mt-4 block w-full text-sm" type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.zip,.jpg,.jpeg,.png,.webp" onChange={e=>setFile(e.target.files[0]||null)} /></div></label>
    {file&&<div className="mt-3 rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-700">Selected: {file.name}</div>}
    <label className="field mt-5">Submission comments<textarea value={comments} onChange={e=>setComments(e.target.value)} rows="4" placeholder="Add a note for your teacher..." /></label>
    <div className="mt-6 flex justify-end"><button className="btn-primary px-5 py-3" type="submit"><Upload size={17}/> Submit assignment</button></div>
  </form></>
}

function History() {
  const { data, user } = useApp()
  const rows = data.submissions.filter(s=>s.studentId===user.id)
  return <><PageHeader title="Submission History" description="Review submitted work and feedback" /><div className="card overflow-hidden"><div className="overflow-x-auto"><table className="table"><thead><tr><th>Assignment</th><th>Submitted</th><th>File</th><th>Submission Status</th><th>Checking Status</th><th>Marks</th><th>Feedback / Return Reason</th></tr></thead><tbody>{rows.map(s=>{const a=data.assignments.find(x=>x.id===s.assignmentId);const submittedStatus=s.submissionStatus||(s.status==='Late'?'Late':'Submitted');const checking=s.checkingStatus||(s.status==='Graded'?'Checked':'Pending Review');return <tr key={s.submissionId||s.id}><td><b>{s.assignmentTitle||a?.title}</b><p className="text-xs text-slate-400">{s.submissionId||s.id}</p></td><td>{s.submissionDate} {s.submissionTime||''}</td><td>{s.submittedFileName||s.fileName}</td><td><Badge tone={submittedStatus==='Late'?'red':'blue'}>{submittedStatus}</Badge></td><td><Badge tone={checking==='Checked'?'green':checking==='Returned'?'red':'amber'}>{checking}</Badge></td><td>{(s.marksObtained??s.marks)!=null?`${s.marksObtained??s.marks} / ${s.maximumMarks||a?.maxMarks}`:'—'}</td><td className="max-w-xs whitespace-normal">{checking==='Returned'?s.resubmissionReason:s.teacherFeedback||s.feedback||'Waiting for evaluation'}</td></tr>})}</tbody></table></div>{!rows.length&&<EmptyState title="No submissions yet" description="Submitted assignments will appear here." />}</div></>
}

function Notes() {
  const { data, user } = useApp()
  const [search, setSearch] = useState('')
  const rows = data.notes?.filter((note) =>
    note.class === user.class &&
    (!note.section || note.section === user.section) &&
    `${note.title} ${note.subject}`.toLowerCase().includes(search.toLowerCase())
  ) || []
  return <>
    <PageHeader title="Class Notes" description="Download study material shared by your teachers" />
    <div className="card mb-5 p-4">
      <div className="relative md:max-w-sm"><Search className="absolute left-3 top-3 text-slate-400" size={17} /><input className="input pl-9" value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search notes" /></div>
    </div>
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {rows.map((note)=><article key={note.id} className="card p-5">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-600"><FileText size={21} /></span>
        <h2 className="mt-4 font-bold">{note.title}</h2>
        <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">{note.description}</p>
        <div className="mt-4 flex items-center justify-between text-xs text-slate-400"><span>{note.subject}</span><span>{note.uploadedDate}</span></div>
        <button onClick={()=>downloadFile(note)} className="btn-secondary mt-4 w-full py-2.5"><Download size={17}/> Download</button>
      </article>)}
    </div>
    {!rows.length&&<div className="card"><EmptyState title="No notes available" description="Your teachers have not shared notes for this class yet." /></div>}
  </>
}

function Profile() {
  const { data, setData, user, setUser, notify } = useApp()
  const [form,setForm]=useState({...user})
  const save=(e)=>{e.preventDefault();const students=data.students.map(s=>s.id===form.id?{...s,...form}:s);const users=data.users.map(u=>u.id===form.id?{...u,...form}:u);setData({...data,students,users});setUser(form);notify('Profile updated successfully')}
  return <><PageHeader title="Student Profile" description="Manage your personal information" /><form onSubmit={save} className="card max-w-4xl p-6"><div className="flex items-center gap-4 border-b border-slate-100 pb-6"><span className="grid h-16 w-16 place-items-center rounded-full bg-blue-100 text-xl font-bold text-blue-700">{form.name?.charAt(0)}</span><div><h2 className="font-bold">{form.name}</h2><p className="text-sm text-slate-500">{form.id}</p></div></div><div className="mt-6 grid gap-5 sm:grid-cols-2">{[['name','Full name'],['email','Email'],['phone','Phone'],['class','Class'],['department','Department'],['course','Course'],['year','Academic year']].map(([key,label])=><label className="field" key={key}>{label}<input value={form[key]||''} onChange={e=>setForm({...form,[key]:e.target.value})}/></label>)}</div><div className="mt-6 flex justify-end"><button className="btn-primary px-5 py-3">Save changes</button></div></form></>
}

export default function StudentPages() {
  const { tab='dashboard' } = useParams()
  if (tab === 'assignments') return <Assignments />
  if (tab === 'submit') return <SubmitAssignment />
  if (tab === 'history') return <History />
  if (tab === 'notes') return <Notes />
  if (tab === 'profile') return <Profile />
  return <StudentDashboard />
}
