export const readStorage = (key, fallback = null) => {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

export const saveStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // The app remains usable when storage is unavailable.
  }
}

export function initializeData() {
  const existing = readStorage('assignhub_data')
  if (existing && typeof existing === 'object') {
    const assignments = existing.assignments || []
    const students = existing.students || []
    const teachers = existing.teachers || []
    const submissions = (existing.submissions || []).map((submission, index) => {
      const assignment = assignments.find((item) => item.id === submission.assignmentId)
      const student = students.find((item) => item.id === submission.studentId)
      const teacherId = assignment?.teacherId || submission.teacherId || ''
      const teacher = teachers.find((item) => item.id === teacherId)
      const legacyStatus = submission.status || 'Submitted'
      const checkingStatus = submission.checkingStatus || (legacyStatus === 'Graded' ? 'Checked' : legacyStatus === 'Returned' ? 'Returned' : 'Pending Review')
      return {
        ...submission,
        submissionId: submission.submissionId || submission.id || `SUB-LEGACY-${index + 1}`,
        id: submission.id || submission.submissionId,
        assignmentId: submission.assignmentId,
        assignmentTitle: submission.assignmentTitle || assignment?.title || 'Assignment',
        studentId: submission.studentId,
        studentName: submission.studentName || student?.name || 'Student',
        studentClass: submission.studentClass || student?.class || assignment?.class || '',
        section: submission.section || student?.section || assignment?.section || '',
        department: submission.department || student?.department || '',
        teacherId,
        teacherName: submission.teacherName || teacher?.name || assignment?.teacherName || '',
        classId: submission.classId || assignment?.classId || '',
        subjectId: submission.subjectId || assignment?.subjectId || '',
        subject: submission.subject || assignment?.subject || '',
        submissionDate: submission.submissionDate || submission.submittedDate || new Date().toISOString().slice(0, 10),
        submissionTime: submission.submissionTime || '',
        dueDate: submission.dueDate || assignment?.dueDate || '',
        submittedFileName: submission.submittedFileName || submission.fileName || '',
        submittedFileType: submission.submittedFileType || submission.fileType || '',
        submittedFileData: submission.submittedFileData || submission.fileData || '',
        submittedFileSize: submission.submittedFileSize || submission.fileSize || '',
        studentComments: submission.studentComments ?? submission.comments ?? '',
        submissionStatus: submission.submissionStatus || (legacyStatus === 'Late' ? 'Late' : 'Submitted'),
        checkingStatus,
        marksObtained: submission.marksObtained ?? submission.marks ?? null,
        maximumMarks: submission.maximumMarks ?? submission.maxMarks ?? assignment?.maxMarks ?? null,
        teacherFeedback: submission.teacherFeedback ?? submission.feedback ?? '',
        evaluationDate: submission.evaluationDate || '',
        resubmissionReason: submission.resubmissionReason || '',
        previousSubmissions: submission.previousSubmissions || [],
      }
    })
    const normalized = {
      ...existing,
      notes: existing.notes || [],
      submissions,
      assignments: existing.assignments || [],
      notifications: existing.notifications || [],
    }
    saveStorage('assignhub_data', normalized)
    return normalized
  }

  const students = [
    { id: 'STU-2026-0001', name: 'Aarav Sharma', email: 'student@assignhub.com', password: 'Student@123', role: 'student', active: true, class: 'Grade 10', section: 'A', department: 'Science', course: 'Secondary Science', year: '2025-26', phone: '+91 98765 43210' },
    { id: 'STU-2026-0002', name: 'Maya Patel', email: 'maya@assignhub.com', password: 'Student@123', role: 'student', active: true, class: 'Grade 10', section: 'A', department: 'Science', course: 'Secondary Science', year: '2025-26', phone: '+91 98765 43211' },
  ]
  const teachers = [
    { id: 'TCH-2026-0001', name: 'Dr. Elena Martin', email: 'teacher@assignhub.com', password: 'Teacher@123', role: 'teacher', active: true, department: 'Science', subjects: ['Mathematics', 'Physics'] },
  ]
  const users = [
    { id: 'ADM-2026-0001', name: 'System Admin', email: 'admin@assignhub.com', password: 'Admin@123', role: 'admin', active: true },
    ...teachers,
    ...students,
  ]
  const assignments = [
    { id: 'ASN-2026-0001', title: 'Quadratic Equations Practice', description: 'Solve and explain quadratic equations using factorisation and the quadratic formula.', instructions: 'Show all working steps and submit a PDF.', subject: 'Mathematics', class: 'Grade 10', section: 'A', category: 'Homework', maxMarks: 50, publishDate: '2026-12-20', dueDate: '2027-01-05', status: 'Published', teacherId: 'TCH-2026-0001', teacherName: 'Dr. Elena Martin' },
    { id: 'ASN-2026-0002', title: 'Newton’s Laws Lab Report', description: 'Write a laboratory report documenting the Newton’s laws experiment.', instructions: 'Include objective, procedure, observations and conclusion.', subject: 'Physics', class: 'Grade 10', section: 'A', category: 'Project', maxMarks: 100, publishDate: '2026-12-18', dueDate: '2027-01-12', status: 'Published', teacherId: 'TCH-2026-0001', teacherName: 'Dr. Elena Martin' },
    { id: 'ASN-2026-0003', title: 'Chemical Bonding Worksheet', description: 'Complete the bonding worksheet and identify ionic and covalent compounds.', instructions: 'Submit before the deadline.', subject: 'Chemistry', class: 'Grade 10', section: 'A', category: 'Worksheet', maxMarks: 25, publishDate: '2026-12-28', dueDate: '2026-12-28', status: 'Draft', teacherId: 'TCH-2026-0001', teacherName: 'Dr. Elena Martin' },
  ]
  const submissions = [
    { id: 'SUB-2026-0001', assignmentId: 'ASN-2026-0001', studentId: 'STU-2026-0001', studentName: 'Aarav Sharma', submissionDate: '2026-12-27', fileName: 'quadratic_equations.pdf', fileSize: '1.2 MB', fileType: 'application/pdf', comments: 'Completed all exercises.', status: 'Graded', marks: 46, feedback: 'Excellent structure and clear working.' },
  ]
  const data = {
    users,
    students,
    teachers,
    classes: [
      { id: 'CLS-2026-0001', name: 'Grade 10', sections: ['A', 'B'], teacherId: 'TCH-2026-0001' },
      { id: 'CLS-2026-0002', name: 'Grade 11', sections: ['A'], teacherId: 'TCH-2026-0001' },
    ],
    subjects: [
      { id: 'SUBJ-2026-0001', name: 'Mathematics', code: 'MATH', teacherIds: ['TCH-2026-0001'], classes: ['Grade 10'] },
      { id: 'SUBJ-2026-0002', name: 'Physics', code: 'PHY', teacherIds: ['TCH-2026-0001'], classes: ['Grade 10'] },
      { id: 'SUBJ-2026-0003', name: 'Chemistry', code: 'CHEM', teacherIds: [], classes: ['Grade 10'] },
    ],
    assignments,
    submissions,
    notes: [
      { id: 'NOTE-2026-0001', title: 'Quadratic Equations Formula Sheet', description: 'Key formulas and examples for quadratic equations.', subject: 'Mathematics', class: 'Grade 10', section: 'A', fileName: 'quadratic_formula_sheet.pdf', fileType: 'application/pdf', fileSize: '480 KB', uploadedDate: '2026-12-21', teacherId: 'TCH-2026-0001', teacherName: 'Dr. Elena Martin' },
      { id: 'NOTE-2026-0002', title: 'Newton’s Laws Reference', description: 'Summary diagram and worked examples.', subject: 'Physics', class: 'Grade 10', section: 'A', fileName: 'newtons_laws.pdf', fileType: 'application/pdf', fileSize: '620 KB', uploadedDate: '2026-12-22', teacherId: 'TCH-2026-0001', teacherName: 'Dr. Elena Martin' },
    ],
    notifications: [
      { id: 1, text: 'Aarav submitted Quadratic Equations Practice', type: 'submission', date: '2026-12-27' },
      { id: 2, text: 'New assignment published for Grade 10', type: 'assignment', date: '2026-12-20' },
    ],
    activities: [
      { id: 1, text: 'Assignment graded successfully', date: '2026-12-27' },
      { id: 2, text: 'Dr. Elena Martin published an assignment', date: '2026-12-20' },
    ],
    settings: { institutionName: 'Greenfield Academy', academicYear: '2025-26', logo: '' },
  }
  saveStorage('assignhub_data', data)
  return data
}
