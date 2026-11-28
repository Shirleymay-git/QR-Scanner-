// --- Navigation & Page Switching ---
const pages = {
  home: document.getElementById('page-home'),
  attendance: document.getElementById('page-attendance'),
  students: document.getElementById('page-students'),
  report: document.getElementById('page-report'),
  subjects: document.getElementById('page-subjects'),
};
const navButtons = {
  home: document.getElementById('nav-home'),
  attendance: document.getElementById('nav-attendance'),
  students: document.getElementById('nav-students'),
  report: document.getElementById('nav-report'),
  subjects: document.getElementById('nav-subjects'),
};
const homeActions = {
  attendance: document.getElementById('goto-attendance'),
  students: document.getElementById('goto-students'),
  report: document.getElementById('goto-report'),
  subjects: document.getElementById('goto-subjects'),
};
function showPage(page) {
  Object.values(pages).forEach(p => p.classList.remove('active'));
  pages[page].classList.add('active');
  Object.values(navButtons).forEach(btn => btn.classList.remove('active'));
  if (navButtons[page]) navButtons[page].classList.add('active');
}
Object.entries(homeActions).forEach(([key, btn]) => {
  btn.onclick = () => showPage(key);
});
// --- Data Storage Helpers ---
function getData(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}
function setData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}
// --- Student Management ---
const studentsTable = document.querySelector('#students-table tbody');
const studentForm = document.getElementById('student-form');
const studentName = document.getElementById('student-name');
const studentRoll = document.getElementById('student-roll');
const studentId = document.getElementById('student-id');
const studentSaveBtn = document.getElementById('student-save-btn');
const studentCancelBtn = document.getElementById('student-cancel-btn');
function renderStudents() {
  const students = getData('students', []);
  studentsTable.innerHTML = '';
  students.forEach((s, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="student-name" data-idx="${idx}">${s.name}</td>
      <td>${s.roll}</td>
      <td><canvas id="qr-${idx}"></canvas></td>
      <td>
        <button class="edit" data-idx="${idx}">Edit</button>
        <button class="delete" data-idx="${idx}">Delete</button>
      </td>
    `;
    studentsTable.appendChild(tr);
    // Generate QR code for student (roll number as QR)
    generateQR(`qr-${idx}`, s.roll);
  });
}
function generateQR(canvasId, text) {
  // Use a simple QR generator (no external dependency for QR generation)
  // Use a fallback if not available
  if (window.QRious) {
    new QRious({element: document.getElementById(canvasId), value: text, size: 48});
  } else {
    // fallback: show roll number
    const ctx = document.getElementById(canvasId).getContext('2d');
    ctx.font = '16px Roboto';
    ctx.fillText(text, 10, 30);
  }
}
function resetStudentForm() {
  studentId.value = '';
  studentName.value = '';
  studentRoll.value = '';
  studentSaveBtn.textContent = 'Add Student';
  studentCancelBtn.style.display = 'none';
}
studentForm.onsubmit = function(e) {
  e.preventDefault();
  const students = getData('students', []);
  const name = studentName.value.trim();
  const roll = studentRoll.value.trim();
  if (!name || !roll) return;
  if (studentId.value) {
    // Edit
    students[+studentId.value] = {name, roll};
  } else {
    // Add
    students.push({name, roll});
  }
  setData('students', students);
  renderStudents();
  resetStudentForm();
};
studentsTable.onclick = function(e) {
  if (e.target.classList.contains('edit')) {
    const idx = +e.target.dataset.idx;
    const students = getData('students', []);
    studentId.value = idx;
    studentName.value = students[idx].name;
    studentRoll.value = students[idx].roll;
    studentSaveBtn.textContent = 'Save';
    studentCancelBtn.style.display = '';
  } else if (e.target.classList.contains('delete')) {
    const idx = +e.target.dataset.idx;
    let students = getData('students', []);
    if (confirm('Delete this student?')) {
      students.splice(idx, 1);
      setData('students', students);
      renderStudents();
      resetStudentForm();
    }
  }
};
studentCancelBtn.onclick = resetStudentForm;
// --- Subject Management ---
const subjectsTable = document.querySelector('#subjects-table tbody');
const subjectForm = document.getElementById('subject-form');
const subjectName = document.getElementById('subject-name');
const subjectId = document.getElementById('subject-id');
const subjectSaveBtn = document.getElementById('subject-save-btn');
const subjectCancelBtn = document.getElementById('subject-cancel-btn');
function renderSubjects() {
  const subjects = getData('subjects', []);
  subjectsTable.innerHTML = '';
  subjects.forEach((s, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${s.name}</td>
      <td>
        <button class="edit" data-idx="${idx}">Edit</button>
        <button class="delete" data-idx="${idx}">Delete</button>
      </td>
    `;
    subjectsTable.appendChild(tr);
  });
  // Update subject dropdowns
  updateSubjectDropdowns();
}
function resetSubjectForm() {
  subjectId.value = '';
  subjectName.value = '';
  subjectSaveBtn.textContent = 'Add Subject';
  subjectCancelBtn.style.display = 'none';
}
subjectForm.onsubmit = function(e) {
  e.preventDefault();
  const subjects = getData('subjects', []);
  const name = subjectName.value.trim();
  if (!name) return;
  if (subjectId.value) {
    subjects[+subjectId.value] = {name};
  } else {
    subjects.push({name});
  }
  setData('subjects', subjects);
  renderSubjects();
  resetSubjectForm();
};
subjectsTable.onclick = function(e) {
  if (e.target.classList.contains('edit')) {
    const idx = +e.target.dataset.idx;
    const subjects = getData('subjects', []);
    subjectId.value = idx;
    subjectName.value = subjects[idx].name;
    subjectSaveBtn.textContent = 'Save';
    subjectCancelBtn.style.display = '';
  } else if (e.target.classList.contains('delete')) {
    const idx = +e.target.dataset.idx;
    let subjects = getData('subjects', []);
    if (confirm('Delete this subject?')) {
      subjects.splice(idx, 1);
      setData('subjects', subjects);
      renderSubjects();
      resetSubjectForm();
    }
  }
};
subjectCancelBtn.onclick = resetSubjectForm;
function updateSubjectDropdowns() {
  // Attendance page
  const subjectSel = document.getElementById('attendance-subject');
  const subjects = getData('subjects', []);
  subjectSel.innerHTML = subjects.map((s, i) => `<option value="${i}">${s.name}</option>`).join('');
  // Report page
  const reportSel = document.getElementById('report-subject');
  reportSel.innerHTML = '<option value="">All</option>' + subjects.map((s, i) => `<option value="${i}">${s.name}</option>`).join('');
}
// --- Attendance Marking (QR Scan) ---
let qrScanner = null;
const qrReaderDiv = document.getElementById('qr-reader');
const attendanceStatus = document.getElementById('attendance-status');
function startQRScanner() {
  if (qrScanner) {
    qrScanner.clear();
    qrScanner = null;
  }
  qrReaderDiv.innerHTML = '';
  qrScanner = new Html5Qrcode('qr-reader');
  qrScanner.start(
    { facingMode: 'environment' },
    { fps: 10, qrbox: 250 },
    onScanSuccess
  ).catch(err => {
    qrReaderDiv.innerHTML = '<div style="color:red;">Camera error: ' + err + '</div>';
  });
}
function stopQRScanner() {
  if (qrScanner) {
    qrScanner.stop().then(() => qrScanner.clear());
    qrScanner = null;
  }
}
function onScanSuccess(decodedText) {
  // Find student by roll number (QR code = roll)
  const students = getData('students', []);
  const idx = students.findIndex(s => s.roll === decodedText);
  if (idx === -1) {
    attendanceStatus.innerHTML = '<span style="color:red;">Unknown QR code!</span>';
    return;
  }
  // Get subject
  const subjectIdx = document.getElementById('attendance-subject').value;
  const subjects = getData('subjects', []);
  if (!subjects[subjectIdx]) {
    attendanceStatus.innerHTML = '<span style="color:red;">Select a subject first.</span>';
    return;
  }
  // Mark attendance
  const today = new Date();
  const dateStr = today.toISOString().slice(0,10);
  const attendance = getData('attendance', []);
  // Prevent duplicate for same day/subject
  if (attendance.some(a => a.studentIdx === idx && a.date === dateStr && a.subjectIdx == subjectIdx)) {
    attendanceStatus.innerHTML = '<span style="color:orange;">Already marked for today.</span>';
    return;
  }
  attendance.push({studentIdx: idx, subjectIdx: +subjectIdx, date: dateStr});
  setData('attendance', attendance);
  attendanceStatus.innerHTML = '<span style="color:green;">Attendance marked for ' + students[idx].name + '!</span>';
  setTimeout(() => { attendanceStatus.innerHTML = ''; }, 2000);
}
// Start/stop QR scanner on page show/hide
navButtons.attendance.onclick = () => {
  showPage('attendance');
  startQRScanner();
};
navButtons.home.onclick = () => {
  stopQRScanner();
  showPage('home');
};
pages.attendance.addEventListener('show', startQRScanner);
// Stop scanner when leaving page
['students','report','subjects'].forEach(page => {
  navButtons[page].onclick = () => stopQRScanner();
});
// --- Attendance Report ---
const reportTable = document.querySelector('#report-table tbody');
const reportMonth = document.getElementById('report-month');
const reportSubject = document.getElementById('report-subject');
const reportStudent = document.getElementById('report-student');
document.getElementById('report-filter-btn').onclick = renderReport;
function renderReport() {
  const students = getData('students', []);
  const subjects = getData('subjects', []);
  const attendance = getData('attendance', []);
  const month = reportMonth.value;
  const subjectIdx = reportSubject.value;
  const studentFilter = reportStudent.value.trim().toLowerCase();
  let filtered = attendance;
  if (month) {
    filtered = filtered.filter(a => a.date.startsWith(month));
  }
  if (subjectIdx) {
    filtered = filtered.filter(a => a.subjectIdx == subjectIdx);
  }
  if (studentFilter) {
    filtered = filtered.filter(a => {
      const s = students[a.studentIdx];
      return s && (s.name.toLowerCase().includes(studentFilter) || s.roll.toLowerCase().includes(studentFilter));
    });
  }
  reportTable.innerHTML = '';
  filtered.forEach(a => {
    const s = students[a.studentIdx];
    const subj = subjects[a.subjectIdx];
    if (!s || !subj) return;
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${s.name}</td><td>${s.roll}</td><td>${subj.name}</td><td>${a.date}</td>`;
    reportTable.appendChild(tr);
  });
}
// --- Initial Render ---
function init() {
  renderStudents();
  renderSubjects();
  updateSubjectDropdowns();
  renderReport();
}
window.onload = init;
// --- QR Code Generator (QRious) Loader ---
(function loadQRious() {
  if (!window.QRious) {
    var script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/qrious@4.0.2/dist/qrious.min.js';
    document.head.appendChild(script);
  }
})();
// --- QR Modal Logic ---
const qrModal = document.getElementById('qr-modal');
const qrModalClose = document.getElementById('qr-modal-close');
const qrModalTitle = document.getElementById('qr-modal-title');
const qrModalCanvas = document.getElementById('qr-modal-canvas');
function showQRModal(name, roll) {
  qrModalTitle.textContent = `${name}'s QR Code`;
  if (window.QRious) {
    new QRious({element: qrModalCanvas, value: roll, size: 256});
  } else {
    const ctx = qrModalCanvas.getContext('2d');
    ctx.clearRect(0,0,256,256);
    ctx.font = '32px Roboto';
    ctx.fillText(roll, 40, 128);
  }
  qrModal.style.display = 'flex';
}
function hideQRModal() {
  qrModal.style.display = 'none';
}
qrModalClose.onclick = hideQRModal;
qrModal.onclick = function(e) {
  if (e.target === qrModal) hideQRModal();
};
studentsTable.addEventListener('click', function(e) {
  if (e.target.classList.contains('student-name')) {
    const idx = +e.target.dataset.idx;
    const students = getData('students', []);
    const s = students[idx];
    if (s) showQRModal(s.name, s.roll);
  }
}); 