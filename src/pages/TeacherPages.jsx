import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ClipboardList, CheckCircle2, Clock3, Upload, Search, Edit3, Trash2, Eye, FileText, Download } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'
import { Badge, EmptyState, Modal, PageHeader, StatCard } from '../components/UI.jsx'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'

function downloadSubmission(file) {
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

function TeacherDashboard() {
  const { data, user }=useApp()
  const assignments=data.assignments.filter(a=>a.teacherId===user.id)
  const submissions=data.submissions.filter(s=>assignments.some(a=>a.id===s.assignmentId))
  const checked=submissions.filter(s=>s.checkingStatus==='Checked').length
  const pending=submissions.filter(s=>s.checkingStatus==='Pending Review').length
  const late=submissions.filter(s=>s.submissionStatus==='Late').length
  const chart=[{name:'Checked',value:checked},{name:'Pending',value:pending},{name:'Returned',value:submissions.filter(s=>s.checkingStatus==='Returned').length}]
  return <>
    <PageHeader title={`Good morning, ${user.name}`} description="Here’s what’s happening with your classes today." />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <StatCard label="Total assignments created" value={assignments.length} icon={ClipboardList}/>
      <StatCard label="Total student submissions" value={submissions.length} icon={Upload} tone="purple"/>
      <StatCard label="Checked assignments" value={checked} icon={CheckCircle2} tone="green"/>
      <StatCard label="Pending assignments" value={pending} icon={Clock3} tone="amber"/>
      <StatCard label="Late submissions" value={late} icon={Upload} tone="red"/>
      <StatCard label="Returned assignments" value={submissions.filter(s=>s.checkingStatus==='Returned').length} icon={Edit3} tone="red"/>
    </div>
    <div className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_.6fr]"><div className="card p-5"><h2 className="font-bold">Recent student submissions</h2><div className="mt-4 space-y-3">{submissions.slice(-4).reverse().map(s=>{const a=data.assignments.find(x=>x.id===s.assignmentId);return <div key={s.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3"><div><p className="text-sm font-semibold">{s.studentName}</p><p className="text-xs text-slate-500">{a?.title}</p></div><Badge tone={s.status==='Graded'?'green':'amber'}>{s.status}</Badge></div>})}{!submissions.length&&<EmptyState title="No submissions" description="Student submissions will appear here."/>}</div></div>
    <div className="card p-5"><h2 className="font-bold">Submission status</h2><div className="h-52"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={chart} dataKey="value" nameKey="name" innerRadius={55} outerRadius={78} paddingAngle={4}>{chart.map((_,i)=><Cell key={i} fill={i?'#f59e0b':'#10b981'}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer></div></div></div>
  </>
}

function CreateAssignment() {
  const { data, user, updateData, uniqueId, notify }=useApp()
  const [form,setForm]=useState(() => ({title:'',description:'',instructions:'',subject:'',class:'',section:'A',category:'Homework',maxMarks:100,publishDate:new Date().toISOString().slice(0,10),dueDate:'',status:'Draft',attachment:''}))
  const [error,setError]=useState('')
  const save=(status)=>{
    if(!form.title||!form.description||!form.subject||!form.class||!form.dueDate){setError('Please complete all required fields.');return}
    if(new Date(form.dueDate)<new Date(form.publishDate)){setError('Due date cannot be earlier than the publish date.');return}
    const assignment={...form,id:uniqueId('ASN','assignments'),status,teacherId:user.id,teacherName:user.name}
    updateData('assignments',[...data.assignments,assignment])
    notify(status==='Published'?'Assignment published successfully':'Assignment saved as draft')
    setForm({title:'',description:'',instructions:'',subject:'',class:'',section:'A',category:'Homework',maxMarks:100,publishDate:new Date().toISOString().slice(0,10),dueDate:'',status:'Draft',attachment:''})
  }
  return <><PageHeader title="Create Assignment" description="Set up a new assignment for your students"/><form onSubmit={e=>{e.preventDefault();save('Published')}} className="card max-w-4xl p-6">
    {error&&<div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}<div className="grid gap-5 sm:grid-cols-2">
      <label className="field sm:col-span-2">Assignment title *<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label>
      <label className="field sm:col-span-2">Description *<textarea required rows="3" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>
      <label className="field sm:col-span-2">Instructions<textarea rows="3" value={form.instructions} onChange={e=>setForm({...form,instructions:e.target.value})}/></label>
      <label className="field">Subject *<select required value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})}><option value="">Select subject</option>{data.subjects.map(s=><option key={s.id}>{s.name}</option>)}</select></label>
      <label className="field">Class *<select required value={form.class} onChange={e=>setForm({...form,class:e.target.value})}><option value="">Select class</option>{data.classes.map(c=><option key={c.id}>{c.name}</option>)}</select></label>
      <label className="field">Section<select value={form.section} onChange={e=>setForm({...form,section:e.target.value})}><option>A</option><option>B</option><option>C</option></select></label>
      <label className="field">Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option>Homework</option><option>Project</option><option>Worksheet</option><option>Quiz</option></select></label>
      <label className="field">Maximum marks<input type="number" min="1" value={form.maxMarks} onChange={e=>setForm({...form,maxMarks:Number(e.target.value)})}/></label>
      <label className="field">Publish date<input type="date" value={form.publishDate} onChange={e=>setForm({...form,publishDate:e.target.value})}/></label>
      <label className="field">Due date *<input required type="date" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})}/></label>
      <label className="field">Attachment<input type="file" onChange={e=>setForm({...form,attachment:e.target.files[0]?.name||''})}/></label>
    </div><div className="mt-6 flex flex-wrap justify-end gap-3"><button type="button" onClick={()=>save('Draft')} className="btn-secondary px-5 py-2.5">Save as draft</button><button type="submit" className="btn-primary px-5 py-2.5">Publish assignment</button></div>
  </form></>
}

function ManageAssignments() {
  const { data,user,updateData,notify}=useApp()
  const [search,setSearch]=useState('');const [subject,setSubject]=useState('All');const [editing,setEditing]=useState(null)
  const rows=data.assignments.filter(a=>a.teacherId===user.id).filter(a=>`${a.title} ${a.class}`.toLowerCase().includes(search.toLowerCase())&&(subject==='All'||a.subject===subject))
  const remove=(id)=>{if(window.confirm('Delete this assignment?')){updateData('assignments',data.assignments.filter(a=>a.id!==id));notify('Assignment deleted','error')}}
  const toggle=(a)=>{updateData('assignments',data.assignments.map(x=>x.id===a.id?{...x,status:x.status==='Published'?'Draft':'Published'}:x));notify(a.status==='Published'?'Assignment unpublished':'Assignment published')}
  return <><PageHeader title="Manage Assignments" description="Edit, publish or remove your assignments"/><div className="card mb-5 grid gap-3 p-4 md:grid-cols-3"><div className="relative"><Search className="absolute left-3 top-3 text-slate-400" size={17}/><input className="input pl-9" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search assignments"/></div><select className="input" value={subject} onChange={e=>setSubject(e.target.value)}><option>All</option>{[...new Set(data.subjects.map(s=>s.name))].map(s=><option key={s}>{s}</option>)}</select></div>
  <div className="card overflow-hidden"><div className="overflow-x-auto"><table className="table"><thead><tr><th>Assignment</th><th>Class</th><th>Subject</th><th>Due date</th><th>Submissions</th><th>Status</th><th>Actions</th></tr></thead><tbody>{rows.map(a=>{const count=data.submissions.filter(s=>s.assignmentId===a.id).length;return <tr key={a.id}><td><b>{a.title}</b><p className="text-xs text-slate-400">{a.id}</p></td><td>{a.class}-{a.section}</td><td>{a.subject}</td><td>{a.dueDate}</td><td>{count}</td><td><Badge tone={a.status==='Published'?'green':'slate'}>{a.status}</Badge></td><td><div className="flex gap-1"><button title="Edit" onClick={()=>setEditing({...a})} className="icon-btn"><Edit3 size={16}/></button><button title="Publish/unpublish" onClick={()=>toggle(a)} className="icon-btn"><Eye size={16}/></button><button title="Delete" onClick={()=>remove(a.id)} className="icon-btn text-red-500"><Trash2 size={16}/></button></div></td></tr>})}</tbody></table></div>{!rows.length&&<EmptyState title="No assignments" description="Create an assignment to get started."/>}</div>
  <Modal open={!!editing} title="Edit assignment" onClose={()=>setEditing(null)}>{editing&&<form onSubmit={e=>{e.preventDefault();updateData('assignments',data.assignments.map(a=>a.id===editing.id?editing:a));setEditing(null);notify('Assignment updated')}}><div className="grid gap-4"><label className="field">Title<input value={editing.title} onChange={e=>setEditing({...editing,title:e.target.value})}/></label><label className="field">Due date<input type="date" value={editing.dueDate} onChange={e=>setEditing({...editing,dueDate:e.target.value})}/></label><button className="btn-primary py-2.5">Save changes</button></div></form>}</Modal></>
}

function checkingTone(status) {
  if (status === 'Checked') return 'green'
  if (status === 'Returned') return 'red'
  return 'amber'
}

function submissionTone(status) {
  if (status === 'Late') return 'red'
  return 'blue'
}

function StudentSubmissions() {
  const { data,user }=useApp()
  const navigate=useNavigate()
  const [search,setSearch]=useState('')
  const [checking,setChecking]=useState('All')
  const [submissionStatus,setSubmissionStatus]=useState('All')
  const [subject,setSubject]=useState('All')
  const [className,setClassName]=useState('All')
  const [sort,setSort]=useState('newest')
  const assignmentIds=data.assignments.filter(a=>a.teacherId===user.id).map(a=>a.id)
  const rows=data.submissions.filter(s=>assignmentIds.includes(s.assignmentId)).filter(s=>{
    const text=`${s.studentName||''} ${s.studentId||''} ${s.assignmentTitle||''} ${s.subject||''}`.toLowerCase()
    return text.includes(search.toLowerCase()) &&
      (checking==='All'||s.checkingStatus===checking) &&
      (submissionStatus==='All'||s.submissionStatus===submissionStatus) &&
      (subject==='All'||s.subject===subject) &&
      (className==='All'||s.studentClass===className)
  }).sort((a,b)=>{
    if(sort==='oldest') return new Date(a.submissionDate)-new Date(b.submissionDate)
    if(sort==='name') return (a.studentName||'').localeCompare(b.studentName||'')
    if(sort==='due') return new Date(a.dueDate)-new Date(b.dueDate)
    if(sort==='checking') return (a.checkingStatus||'').localeCompare(b.checkingStatus||'')
    return new Date(b.submissionDate)-new Date(a.submissionDate)
  })
  return <><PageHeader title="Student Submissions" description="All submissions for assignments created by you"/>
    <div className="card mb-5 grid gap-3 p-4 md:grid-cols-3 xl:grid-cols-6">
      <div className="relative xl:col-span-2"><Search className="absolute left-3 top-3 text-slate-400" size={17}/><input className="input pl-9" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search name, ID, assignment or subject"/></div>
      <select className="input" value={checking} onChange={e=>setChecking(e.target.value)}>{['All','Pending Review','Checked','Returned'].map(v=><option key={v}>{v==='All'?'All checking statuses':v}</option>)}</select>
      <select className="input" value={submissionStatus} onChange={e=>setSubmissionStatus(e.target.value)}>{['All','Submitted','Late'].map(v=><option key={v}>{v==='All'?'All submission statuses':v}</option>)}</select>
      <select className="input" value={subject} onChange={e=>setSubject(e.target.value)}><option value="All">All subjects</option>{[...new Set(rows.map(s=>s.subject).filter(Boolean))].map(v=><option key={v}>{v}</option>)}</select>
      <select className="input" value={className} onChange={e=>setClassName(e.target.value)}><option value="All">All classes</option>{[...new Set(rows.map(s=>s.studentClass).filter(Boolean))].map(v=><option key={v}>{v}</option>)}</select>
      <select className="input" value={sort} onChange={e=>setSort(e.target.value)}><option value="newest">Newest submission</option><option value="oldest">Oldest submission</option><option value="name">Student name</option><option value="due">Due date</option><option value="checking">Checking status</option></select>
    </div>
    <div className="card overflow-hidden"><div className="overflow-x-auto"><table className="table"><thead><tr><th>Student Name</th><th>Student ID</th><th>Class</th><th>Assignment</th><th>Subject</th><th>Submission Date</th><th>Time</th><th>Submission Status</th><th>Checking Status</th><th>Marks</th><th>Action</th></tr></thead><tbody>{rows.map(s=>{
      const marks=s.marksObtained!=null?`${s.marksObtained}/${s.maximumMarks}`:'—'
      return <tr key={s.submissionId||s.id}><td><button onClick={()=>navigate(`/teacher/student-history/${s.studentId}`)} className="font-bold text-blue-600">{s.studentName}</button></td><td>{s.studentId}</td><td>{s.studentClass}-{s.section}</td><td>{s.assignmentTitle}</td><td>{s.subject}</td><td>{s.submissionDate}</td><td>{s.submissionTime||'—'}</td><td><Badge tone={submissionTone(s.submissionStatus)}>{s.submissionStatus}</Badge></td><td><Badge tone={checkingTone(s.checkingStatus)}>{s.checkingStatus}</Badge></td><td>{marks}</td><td><button onClick={()=>navigate(`/teacher/evaluate/${s.submissionId||s.id}`)} className="text-sm font-semibold text-blue-600">{s.checkingStatus==='Checked'?'View / Edit':'Check assignment'}</button></td></tr>
    })}</tbody></table></div>{!rows.length&&<EmptyState title="No submissions found" description="Submissions matching your filters will appear here."/>}</div></>
}

function PendingReviews() {
  const { data,user }=useApp()
  const navigate=useNavigate()
  const [search,setSearch]=useState('');const [subject,setSubject]=useState('All');const [className,setClassName]=useState('All');const [student,setStudent]=useState('All');const [assignment,setAssignment]=useState('All');const [date,setDate]=useState('')
  const [today]=useState(()=>new Date())
  const assignmentIds=data.assignments.filter(a=>a.teacherId===user.id).map(a=>a.id)
  const all=data.submissions.filter(s=>assignmentIds.includes(s.assignmentId)&&s.checkingStatus==='Pending Review')
  const rows=all.filter(s=>{
    const text=`${s.studentName||''} ${s.studentId||''} ${s.assignmentTitle||''} ${s.subject||''}`.toLowerCase()
    return text.includes(search.toLowerCase()) &&
      (subject==='All'||s.subject===subject)&&(className==='All'||s.studentClass===className)&&
      (student==='All'||s.studentId===student)&&(assignment==='All'||s.assignmentId===assignment)&&
      (!date||s.submissionDate===date)
  })
  const daysPending=(date)=>{
    const [year,month,day]=(date||'').split('-').map(Number)
    if(!year||!month||!day) return 0
    const submittedTime=Date.UTC(year,month-1,day)
    return Math.max(0,Math.floor((today.getTime()-submittedTime)/86400000))
  }
  return <><PageHeader title="Pending Reviews" description="Submitted assignments waiting for evaluation"/>
    <div className="card mb-5 grid gap-3 p-4 md:grid-cols-3 xl:grid-cols-6">
      <div className="relative xl:col-span-2"><Search className="absolute left-3 top-3 text-slate-400" size={17}/><input className="input pl-9" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search submissions"/></div>
      <select className="input" value={subject} onChange={e=>setSubject(e.target.value)}><option value="All">All subjects</option>{[...new Set(all.map(s=>s.subject).filter(Boolean))].map(v=><option key={v}>{v}</option>)}</select>
      <select className="input" value={className} onChange={e=>setClassName(e.target.value)}><option value="All">All classes</option>{[...new Set(all.map(s=>s.studentClass).filter(Boolean))].map(v=><option key={v}>{v}</option>)}</select>
      <select className="input" value={student} onChange={e=>setStudent(e.target.value)}><option value="All">All students</option>{[...new Map(all.map(s=>[s.studentId,s])).values()].map(s=><option value={s.studentId} key={s.studentId}>{s.studentName}</option>)}</select>
      <select className="input" value={assignment} onChange={e=>setAssignment(e.target.value)}><option value="All">All assignments</option>{[...new Map(all.map(s=>[s.assignmentId,s])).values()].map(s=><option value={s.assignmentId} key={s.assignmentId}>{s.assignmentTitle}</option>)}</select>
      <input className="input" type="date" value={date} onChange={e=>setDate(e.target.value)} aria-label="Submission date"/>
    </div>
    <div className="card overflow-hidden"><div className="overflow-x-auto"><table className="table"><thead><tr><th>Student</th><th>Student ID</th><th>Assignment</th><th>Subject</th><th>Submission Date</th><th>Due Date</th><th>Submission Type</th><th>Days Pending</th><th>Action</th></tr></thead><tbody>{rows.map(s=><tr key={s.submissionId||s.id}><td><button onClick={()=>navigate(`/teacher/student-history/${s.studentId}`)} className="font-bold text-blue-600">{s.studentName}</button></td><td>{s.studentId}</td><td>{s.assignmentTitle}</td><td>{s.subject}</td><td>{s.submissionDate}</td><td>{s.dueDate}</td><td>{(s.submittedFileName||s.fileName||'').split('.').pop().toUpperCase()}</td><td>{daysPending(s.submissionDate)} days</td><td><button onClick={()=>navigate(`/teacher/evaluate/${s.submissionId||s.id}`)} className="btn-primary px-3 py-2 text-xs">Check Assignment</button></td></tr>)}</tbody></table></div>{!rows.length&&<EmptyState title="Great! All submitted assignments have been reviewed." description="No pending submissions match the active filters."/>}</div></>
}

function CheckedAssignments() {
  const { data,user }=useApp()
  const navigate=useNavigate()
  const [search,setSearch]=useState('')
  const assignmentIds=data.assignments.filter(a=>a.teacherId===user.id).map(a=>a.id)
  const rows=data.submissions.filter(s=>assignmentIds.includes(s.assignmentId)&&s.checkingStatus==='Checked').filter(s=>`${s.studentName||''} ${s.studentId||''} ${s.assignmentTitle||''} ${s.subject||''}`.toLowerCase().includes(search.toLowerCase()))
  return <><PageHeader title="Checked Assignments" description="Evaluated submissions and published marks"/>
    <div className="card mb-5 p-4"><div className="relative md:max-w-sm"><Search className="absolute left-3 top-3 text-slate-400" size={17}/><input className="input pl-9" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search checked assignments"/></div></div>
    <div className="card overflow-hidden"><div className="overflow-x-auto"><table className="table"><thead><tr><th>Student Name</th><th>Student ID</th><th>Assignment</th><th>Subject</th><th>Submission Date</th><th>Evaluation Date</th><th>Marks Obtained</th><th>Maximum Marks</th><th>Checking Status</th><th>Action</th></tr></thead><tbody>{rows.map(s=><tr key={s.submissionId||s.id}><td><b>{s.studentName}</b></td><td>{s.studentId}</td><td>{s.assignmentTitle}</td><td>{s.subject}</td><td>{s.submissionDate}</td><td>{s.evaluationDate||'—'}</td><td>{s.marksObtained}</td><td>{s.maximumMarks}</td><td><Badge tone="green">Checked</Badge></td><td><button onClick={()=>navigate(`/teacher/evaluate/${s.submissionId||s.id}`)} className="text-sm font-semibold text-blue-600">View Evaluation / Edit</button></td></tr>)}</tbody></table></div>{!rows.length&&<EmptyState title="No checked assignments" description="Evaluated submissions will appear here."/>}</div></>
}

function StudentSubmissionHistory() {
  const { data,user }=useApp()
  const { submissionId:studentId }=useParams()
  const navigate=useNavigate()
  const student=data.students.find(s=>s.id===studentId)
  const assignmentIds=data.assignments.filter(a=>a.teacherId===user.id).map(a=>a.id)
  const rows=data.submissions.filter(s=>s.studentId===studentId&&assignmentIds.includes(s.assignmentId))
  const checked=rows.filter(s=>s.checkingStatus==='Checked').length
  const pending=rows.filter(s=>s.checkingStatus==='Pending Review').length
  const returned=rows.filter(s=>s.checkingStatus==='Returned').length
  return <><button onClick={()=>navigate(-1)} className="mb-4 text-sm font-semibold text-blue-600">← Back</button><PageHeader title="Student Submission History" description="Complete submission history for this student"/>
    <div className="card mb-5 p-5"><div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-xl font-bold">{student?.name||rows[0]?.studentName||'Student'}</h2><p className="mt-1 text-sm text-slate-500">{studentId} · {student?.class||rows[0]?.studentClass||''}-{student?.section||rows[0]?.section||''}</p><p className="mt-1 text-sm text-slate-500">{student?.department||rows[0]?.department||'Department'}</p></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-4"><div className="rounded-xl bg-slate-50 p-3 text-center"><b>{rows.length}</b><p className="text-xs text-slate-500">Submitted</p></div><div className="rounded-xl bg-emerald-50 p-3 text-center"><b>{checked}</b><p className="text-xs text-slate-500">Checked</p></div><div className="rounded-xl bg-amber-50 p-3 text-center"><b>{pending}</b><p className="text-xs text-slate-500">Pending</p></div><div className="rounded-xl bg-red-50 p-3 text-center"><b>{returned}</b><p className="text-xs text-slate-500">Returned</p></div></div></div></div>
    <div className="card overflow-hidden"><div className="overflow-x-auto"><table className="table"><thead><tr><th>Assignment</th><th>Subject</th><th>Submission Date</th><th>Due Date</th><th>Checking Status</th><th>Marks</th><th>Teacher Feedback</th><th>View Assignment</th></tr></thead><tbody>{rows.map(s=>{const a=data.assignments.find(x=>x.id===s.assignmentId);return <tr key={s.submissionId||s.id}><td><b>{s.assignmentTitle||a?.title}</b></td><td>{s.subject||a?.subject}</td><td>{s.submissionDate}</td><td>{s.dueDate||a?.dueDate}</td><td><Badge tone={checkingTone(s.checkingStatus)}>{s.checkingStatus}</Badge></td><td>{s.marksObtained!=null?`${s.marksObtained}/${s.maximumMarks}`:'—'}</td><td className="max-w-xs whitespace-normal">{s.teacherFeedback||s.resubmissionReason||'—'}</td><td><button onClick={()=>navigate(`/teacher/evaluate/${s.submissionId||s.id}`)} className="text-sm font-semibold text-blue-600">View Assignment</button></td></tr>})}</tbody></table></div>{!rows.length&&<EmptyState title="No submission history" description="This student has not submitted assignments to you yet."/>}</div></>
}

function Evaluate() {
  const { data,user,updateData,notify}=useApp()
  const navigate=useNavigate()
  const { submissionId }=useParams()
  const selected=data.submissions.find(s=>(s.submissionId||s.id)===(submissionId||''))
  const [marks,setMarks]=useState(selected?.marksObtained?.toString()||'')
  const [feedback,setFeedback]=useState(selected?.teacherFeedback||'')
  const [evaluationDate,setEvaluationDate]=useState(selected?.evaluationDate||'')
  const [returnReason,setReturnReason]=useState(selected?.resubmissionReason||'')
  const [error,setError]=useState('')
  const assignment=selected&&data.assignments.find(a=>a.id===selected.assignmentId)
  if(!selected) return <><PageHeader title="Evaluate Assignment" description="Submission not found"/><div className="card"><EmptyState title="Submission unavailable" description="It may have been deleted or belongs to another teacher."/></div></>
  if(selected.teacherId&&selected.teacherId!==user.id) return <><PageHeader title="Evaluate Assignment" description="Unauthorized submission"/><div className="card"><EmptyState title="This submission is not assigned to you" description="You cannot evaluate submissions for unrelated teachers."/></div></>
  const fileName=selected.submittedFileName||selected.fileName||''
  const fileData=selected.submittedFileData||selected.fileData||''
  const fileType=selected.submittedFileType||selected.fileType||''
  const open=()=>{
    if(!fileData){window.alert('The uploaded file is unavailable in this browser session.');return}
    const link=document.createElement('a');link.href=fileData;link.download=fileName||'submission';link.click()
  }
  const save=(checked=true)=>{
    setError('')
    const value=Number(marks)
    const maximum=Number(assignment?.maxMarks||selected.maximumMarks||0)
    if(marks===''||Number.isNaN(value)||value<0||value>maximum){setError(`Marks must be between 0 and ${maximum}.`);return}
    if(!feedback.trim()){setError('Written feedback is required.');return}
    if(!evaluationDate){setError('Evaluation date is required.');return}
    const updated={...selected,marksObtained:value,maximumMarks:maximum,teacherFeedback:feedback.trim(),evaluationDate,checkingStatus:checked?'Checked':selected.checkingStatus,status:'Graded'}
    updateData('submissions',data.submissions.map(s=>(s.submissionId||s.id)===(selected.submissionId||selected.id)?updated:s))
    updateData('notifications',[...(data.notifications||[]),{id:Date.now(),targetUserId:selected.studentId,text:`${assignment?.title||selected.assignmentTitle} was checked. Marks: ${value}/${maximum}.`,type:'grade',date:new Date().toISOString()}])
    notify(checked?'Evaluation saved and marked as checked':'Evaluation saved')
    if(checked) navigate('/teacher/checked')
  }
  const returnSubmission=(e)=>{
    e.preventDefault()
    if(!returnReason.trim()){setError('A resubmission reason is required.');return}
    if(!window.confirm('Return this assignment for resubmission?')) return
    const updated={...selected,checkingStatus:'Returned',resubmissionReason:returnReason.trim(),status:'Returned'}
    updateData('submissions',data.submissions.map(s=>(s.submissionId||s.id)===(selected.submissionId||selected.id)?updated:s))
    updateData('notifications',[...(data.notifications||[]),{id:Date.now(),targetUserId:selected.studentId,text:`${assignment?.title||selected.assignmentTitle} was returned. Reason: ${returnReason.trim()}`,type:'returned',date:new Date().toISOString()}])
    notify('Assignment returned for resubmission','error')
    navigate('/teacher/submissions')
  }
  return <><button onClick={()=>navigate(-1)} className="mb-4 text-sm font-semibold text-blue-600">← Back</button><PageHeader title="Check Assignment" description="Review the student file and publish an evaluation"/>
    <div className="grid gap-5 xl:grid-cols-[.9fr_1.1fr]"><section className="card p-5"><h2 className="font-bold">Student Submission Details</h2><div className="mt-4 grid gap-4 sm:grid-cols-2 text-sm"><div><p className="text-xs text-slate-400">Student</p><b>{selected.studentName}</b></div><div><p className="text-xs text-slate-400">Student ID</p><b>{selected.studentId}</b></div><div><p className="text-xs text-slate-400">Class</p><b>{selected.studentClass}-{selected.section}</b></div><div><p className="text-xs text-slate-400">Department</p><b>{selected.department||'—'}</b></div><div><p className="text-xs text-slate-400">Assignment</p><b>{selected.assignmentTitle||assignment?.title}</b></div><div><p className="text-xs text-slate-400">Subject</p><b>{selected.subject||assignment?.subject}</b></div><div><p className="text-xs text-slate-400">Due date</p><b>{selected.dueDate||assignment?.dueDate}</b></div><div><p className="text-xs text-slate-400">Submitted</p><b>{selected.submissionDate} {selected.submissionTime||''}</b></div></div><div className="mt-5 rounded-xl bg-slate-50 p-4"><p className="text-xs font-bold text-slate-500">Assignment description</p><p className="mt-2 text-sm leading-6 text-slate-600">{assignment?.description||'—'}</p><p className="mt-4 text-xs font-bold text-slate-500">Teacher instructions</p><p className="mt-2 text-sm text-slate-600">{assignment?.instructions||'—'}</p></div><div className="mt-4 rounded-xl border border-slate-200 p-4"><p className="text-xs font-bold text-slate-500">Student comments</p><p className="mt-2 text-sm text-slate-600">{selected.studentComments||'No comments'}</p></div></section>
      <section className="space-y-5"><div className="card p-5"><h2 className="font-bold">Submitted Assignment</h2><div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm"><b>{fileName||'File unavailable'}</b><p className="mt-1 text-slate-500">{fileType||'Unknown file type'} · {selected.submittedFileSize||selected.fileSize||''}</p></div>{fileData&&fileType==='application/pdf'?<iframe title="Submitted PDF preview" src={fileData} className="mt-4 h-[360px] w-full rounded-xl border border-slate-200"/>:<div className="mt-4 rounded-xl border border-dashed border-slate-200 p-5 text-center text-sm text-slate-500">Preview unavailable. Use download/open for this file type.</div>}<button type="button" onClick={open} className="btn-secondary mt-4 w-full py-2.5"><Download size={16}/> Download / Open submitted file</button></div>
      <form onSubmit={(e)=>{e.preventDefault();save(true)}} className="card p-5"><h2 className="font-bold">Teacher Evaluation</h2>{error&&<div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}<div className="mt-4 grid gap-4 sm:grid-cols-3"><label className="field">Marks obtained<input required type="number" min="0" value={marks} onChange={e=>setMarks(e.target.value)} /></label><label className="field">Maximum marks<input disabled value={assignment?.maxMarks||selected.maximumMarks||''}/></label><label className="field">Evaluation date<input required type="date" value={evaluationDate} onChange={e=>setEvaluationDate(e.target.value)} /></label></div><label className="field mt-4">Teacher feedback<textarea required rows="5" value={feedback} onChange={e=>setFeedback(e.target.value)} placeholder="Write feedback for the student..."/></label><label className="field mt-4">Return reason (required only for resubmission)<textarea rows="3" value={returnReason} onChange={e=>setReturnReason(e.target.value)} placeholder="Explain what the student should revise..."/></label><div className="mt-5 flex flex-wrap justify-end gap-3"><button type="button" onClick={returnSubmission} className="btn-secondary px-4 py-3 text-red-600">Return for Resubmission</button><button type="submit" className="btn-primary px-5 py-3"><CheckCircle2 size={17}/> {selected.checkingStatus==='Checked'?'Update Evaluation':'Mark as Checked'}</button></div></form></section></div></>
}

function NotesManager(){
  const { data,user,updateData,uniqueId,notify }=useApp()
  const [modal,setModal]=useState(false)
  const [form,setForm]=useState({title:'',description:'',subject:'',class:'',section:'A',file:null})
  const [error,setError]=useState('')
  const rows=(data.notes||[]).filter(n=>n.teacherId===user.id)

  const save=(e)=>{
    e.preventDefault()
    setError('')
    if(!form.title||!form.subject||!form.class||!form.file){setError('Title, subject, class and file are required.');return}
    const ext=form.file.name.split('.').pop().toLowerCase()
    if(!['pdf','jpg','jpeg','png','webp'].includes(ext)){setError('Only PDF and image files are allowed.');return}
    if(form.file.size>5*1024*1024){setError('File size must not exceed 5 MB.');return}
    const reader=new FileReader()
    reader.onload=()=>{
      const note={
        id:uniqueId('NOTE','notes'),title:form.title,description:form.description,
        subject:form.subject,class:form.class,section:form.section,
        fileName:form.file.name,fileType:form.file.type,fileSize:`${(form.file.size/1024/1024).toFixed(2)} MB`,
        fileData:reader.result,uploadedDate:new Date().toISOString().slice(0,10),
        teacherId:user.id,teacherName:user.name,
      }
      updateData('notes',[...(data.notes||[]),note])
      notify('Study note uploaded successfully')
      setForm({title:'',description:'',subject:'',class:'',section:'A',file:null})
      setModal(false)
    }
    reader.onerror=()=>setError('Unable to read the selected file.')
    reader.readAsDataURL(form.file)
  }

  const remove=(note)=>{
    if(window.confirm(`Delete ${note.title}?`)){
      updateData('notes',(data.notes||[]).filter(n=>n.id!==note.id))
      notify('Note deleted','error')
    }
  }

  return <><PageHeader title="Notes & Study Material" description="Upload resources for your students" action={<button onClick={()=>setModal(true)} className="btn-primary px-4 py-2.5"><Upload size={17}/> Upload note</button>}/>
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{rows.map(note=><article key={note.id} className="card p-5">
      <span className="grid h-11 w-11 place-items-center rounded-xl bg-violet-50 text-violet-600"><FileText size={21}/></span>
      <h2 className="mt-4 font-bold">{note.title}</h2><p className="mt-2 min-h-12 text-sm text-slate-500">{note.description||'Study material'}</p>
      <p className="mt-4 text-xs text-slate-400">{note.subject} · {note.class}-{note.section}</p>
      <div className="mt-4 flex gap-2"><button onClick={()=>downloadSubmission(note)} className="btn-secondary flex-1 py-2.5"><Download size={16}/> Download</button><button onClick={()=>remove(note)} className="icon-btn text-red-500"><Trash2 size={16}/></button></div>
    </article>)}</div>
    {!rows.length&&<div className="card"><EmptyState title="No notes uploaded" description="Upload your first PDF or image for students."/></div>}
    <Modal open={modal} title="Upload study note" onClose={()=>setModal(false)}><form onSubmit={save} className="grid gap-4">
      {error&&<div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
      <label className="field">Note title *<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label>
      <label className="field">Description<textarea rows="3" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>
      <label className="field">Subject *<select required value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})}><option value="">Select subject</option>{data.subjects.map(s=><option key={s.id}>{s.name}</option>)}</select></label>
      <div className="grid grid-cols-2 gap-4"><label className="field">Class *<select required value={form.class} onChange={e=>setForm({...form,class:e.target.value})}><option value="">Select class</option>{data.classes.map(c=><option key={c.id}>{c.name}</option>)}</select></label><label className="field">Section<select value={form.section} onChange={e=>setForm({...form,section:e.target.value})}><option>A</option><option>B</option><option>C</option></select></label></div>
      <label className="field">PDF or image *<input required type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={e=>setForm({...form,file:e.target.files[0]||null})}/></label>
      <button className="btn-primary py-3" type="submit"><Upload size={17}/> Upload note</button>
    </form></Modal></>
}

function TeacherProfile(){
  const {data,setData,user,setUser,notify}=useApp();const [form,setForm]=useState({...user});const save=e=>{e.preventDefault();setData({...data,users:data.users.map(u=>u.id===form.id?form:u),teachers:data.teachers.map(t=>t.id===form.id?form:t)});setUser(form);notify('Profile updated')}
  return <><PageHeader title="Teacher Profile" description="Manage your account and teaching details"/><form onSubmit={save} className="card max-w-3xl p-6"><div className="grid gap-5 sm:grid-cols-2">{[['name','Full name'],['email','Email'],['id','Teacher ID'],['department','Department']].map(([k,l])=><label className="field" key={k}>{l}<input disabled={k==='id'} value={form[k]||''} onChange={e=>setForm({...form,[k]:e.target.value})}/></label>)}<label className="field sm:col-span-2">Subjects<input value={(form.subjects||[]).join(', ')} onChange={e=>setForm({...form,subjects:e.target.value.split(',').map(s=>s.trim()).filter(Boolean)})}/></label></div><button className="btn-primary mt-6 px-5 py-3">Save changes</button></form></>
}

export default function TeacherPages(){
  const {tab='dashboard',submissionId}=useParams()
  if(tab==='create')return<CreateAssignment/>
  if(tab==='assignments')return<ManageAssignments/>
  if(tab==='submissions')return<StudentSubmissions/>
  if(tab==='pending')return<PendingReviews/>
  if(tab==='checked')return<CheckedAssignments/>
  if(tab==='student-history')return<StudentSubmissionHistory/>
  if(tab==='evaluate')return<Evaluate key={submissionId||'evaluate'}/>
  if(tab==='notes')return<NotesManager/>
  if(tab==='profile')return<TeacherProfile/>
  return<TeacherDashboard/>
}
