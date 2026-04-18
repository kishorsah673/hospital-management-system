// Neuro Hospital Management System - JavaScript
// Local storage management
let patients = JSON.parse(localStorage.getItem('patients')) || [];
let doctors = JSON.parse(localStorage.getItem('doctors')) || [];
let appointments = JSON.parse(localStorage.getItem('appointments')) || [];

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    const pagePath = window.location.pathname;
    
    if (pagePath.includes('dashboard.html')) {
        loadDashboard();
    } else if (pagePath.includes('patients.html')) {
        loadPatientsPage();
    } else if (pagePath.includes('doctors.html')) {
        loadDoctorsPage();
    } else if (pagePath.includes('appointments.html')) {
        loadAppointmentsPage();
    } else if (pagePath.includes('reports.html')) {
        loadReportsPage();
    }
});

// ========== UTILITY FUNCTIONS ==========
function saveData() {
    localStorage.setItem('patients', JSON.stringify(patients));
    localStorage.setItem('doctors', JSON.stringify(doctors));
    localStorage.setItem('appointments', JSON.stringify(appointments));
}

function generateId(arr) {
    return arr.length > 0 ? Math.max(...arr.map(x => x.id || 0)) + 1 : 1;
}

// ========== DASHBOARD FUNCTIONS ==========
function loadDashboard() {
    updateDashboardStats();
    updateRecentPatients();
    updateRecentAppointments();
}

function updateDashboardStats() {
    const totalPatientsEl = document.getElementById('totalPatients');
    const totalDoctorsEl = document.getElementById('totalDoctors');
    const todayAppointmentsEl = document.getElementById('todayAppointments');
    const pendingTasksEl = document.getElementById('pendingTasks');
    const doctorCountEl = document.getElementById('doctorCount');

    if (totalPatientsEl) totalPatientsEl.textContent = patients.length;
    if (totalDoctorsEl) totalDoctorsEl.textContent = doctors.length;
    
    const today = new Date().toDateString();
    const todayAppts = appointments.filter(a => {
        const apptDate = new Date(a.dateTime).toDateString();
        return apptDate === today;
    });
    if (todayAppointmentsEl) todayAppointmentsEl.textContent = todayAppts.length;
    if (pendingTasksEl) pendingTasksEl.textContent = todayAppts.filter(a => a.status !== 'Completed').length;
    if (doctorCountEl) doctorCountEl.textContent = doctors.length;
}

function updateRecentPatients() {
    const list = document.getElementById('recentPatients');
    if (!list) return;
    
    list.innerHTML = '';
    const recent = patients.slice(-5).reverse();
    
    if (recent.length === 0) {
        const li = document.createElement('li');
        li.className = 'list-group-item';
        li.textContent = 'No patients yet';
        list.appendChild(li);
    } else {
        recent.forEach(p => {
            const li = document.createElement('li');
            li.className = 'list-group-item';
            li.textContent = `${p.name} - Room ${p.room}`;
            list.appendChild(li);
        });
    }
}

function updateRecentAppointments() {
    const list = document.getElementById('recentAppointments');
    if (!list) return;
    
    list.innerHTML = '';
    const recent = appointments.slice(-5).reverse();
    
    if (recent.length === 0) {
        const li = document.createElement('li');
        li.className = 'list-group-item';
        li.textContent = 'No appointments yet';
        list.appendChild(li);
    } else {
        recent.forEach(a => {
            const li = document.createElement('li');
            li.className = 'list-group-item';
            li.textContent = `${a.patientName} with Dr. ${a.doctorName} - ${new Date(a.dateTime).toLocaleDateString()}`;
            list.appendChild(li);
        });
    }
}

// ========== PATIENT FUNCTIONS ==========
function loadPatientsPage() {
    const form = document.getElementById('patientForm');
    if (form) {
        form.addEventListener('submit', addPatient);
    }
    displayPatients();
}

function displayPatients() {
    const tbody = document.getElementById('patientTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (patients.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No patients added yet</td></tr>';
        return;
    }
    
    patients.forEach((p, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${p.id}</td>
            <td>${p.name}</td>
            <td>${p.age}</td>
            <td>${p.gender}</td>
            <td>${p.problem}</td>
            <td>${p.room}</td>
            <td>${p.phone}</td>
            <td>
                <button class="btn btn-sm btn-secondary" onclick="deletePatient(${index})">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function addPatient(e) {
    e.preventDefault();
    
    const patient = {
        id: generateId(patients),
        name: document.getElementById('patientName').value,
        age: document.getElementById('patientAge').value,
        gender: document.getElementById('patientGender').value,
        phone: document.getElementById('patientPhone').value,
        problem: document.getElementById('patientProblem').value,
        room: document.getElementById('patientRoom').value,
        dateAdmitted: new Date().toLocaleDateString()
    };
    
    patients.push(patient);
    saveData();
    displayPatients();
    updateDashboardStats();
    e.target.reset();
    alert('Patient added successfully!');
}

function deletePatient(index) {
    if (confirm('Are you sure you want to delete this patient?')) {
        patients.splice(index, 1);
        saveData();
        displayPatients();
        updateDashboardStats();
    }
}

// ========== DOCTOR FUNCTIONS ==========
function loadDoctorsPage() {
    const form = document.getElementById('doctorForm');
    if (form) {
        form.addEventListener('submit', addDoctor);
    }
    displayDoctors();
    displayDoctorsGrid();
}

function displayDoctors() {
    const tbody = document.getElementById('doctorTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (doctors.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No doctors added yet</td></tr>';
        return;
    }
    
    doctors.forEach((d, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${d.id}</td>
            <td>Dr. ${d.name}</td>
            <td>${d.specialty}</td>
            <td>${d.experience} years</td>
            <td>${d.phone}</td>
            <td>${d.email}</td>
            <td>${d.schedule}</td>
            <td>
                <button class="btn btn-sm btn-secondary" onclick="deleteDoctor(${index})">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function displayDoctorsGrid() {
    const grid = document.getElementById('doctorsGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    doctors.forEach((d, index) => {
        const card = document.createElement('div');
        card.className = 'doctor-profile';
        card.innerHTML = `
            <div style="font-size: 3rem; margin: 1rem 0;">👨‍⚕️</div>
            <h4>Dr. ${d.name}</h4>
            <p><strong>${d.specialty}</strong></p>
            <p>Experience: ${d.experience} years</p>
            <p>📞 ${d.phone}</p>
            <p>📧 ${d.email}</p>
            <p><strong>Available:</strong> ${d.schedule}</p>
        `;
        grid.appendChild(card);
    });
}

function addDoctor(e) {
    e.preventDefault();
    
    const doctor = {
        id: generateId(doctors),
        name: document.getElementById('doctorName').value,
        specialty: document.getElementById('doctorSpecialty').value,
        phone: document.getElementById('doctorPhone').value,
        experience: document.getElementById('doctorExperience').value,
        schedule: document.getElementById('doctorSchedule').value,
        email: document.getElementById('doctorEmail').value
    };
    
    doctors.push(doctor);
    saveData();
    displayDoctors();
    displayDoctorsGrid();
    updateDashboardStats();
    e.target.reset();
    alert('Doctor added successfully!');
}

function deleteDoctor(index) {
    if (confirm('Are you sure you want to delete this doctor?')) {
        doctors.splice(index, 1);
        saveData();
        displayDoctors();
        displayDoctorsGrid();
        updateDashboardStats();
    }
}

// ========== APPOINTMENT FUNCTIONS ==========
function loadAppointmentsPage() {
    const form = document.getElementById('appointmentForm');
    if (form) {
        form.addEventListener('submit', addAppointment);
    }
    displayAppointments();
}

function displayAppointments() {
    const tbody = document.getElementById('appointmentTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (appointments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No appointments yet</td></tr>';
        return;
    }
    
    appointments.forEach((a, index) => {
        const apptDate = new Date(a.dateTime);
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${a.id}</td>
            <td>${a.patientName}</td>
            <td>Dr. ${a.doctorName}</td>
            <td>${apptDate.toLocaleDateString()} ${apptDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</td>
            <td>${a.reason}</td>
            <td><span class="status-badge">${a.status}</span></td>
            <td>${a.phone}</td>
            <td>
                <button class="btn btn-sm btn-secondary" onclick="deleteAppointment(${index})">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function addAppointment(e) {
    e.preventDefault();
    
    const appointment = {
        id: generateId(appointments),
        patientName: document.getElementById('appointmentPatientName').value,
        doctorName: document.getElementById('appointmentDoctor').value,
        dateTime: document.getElementById('appointmentDate').value + ' ' + document.getElementById('appointmentTime').value,
        reason: document.getElementById('appointmentReason').value,
        phone: document.getElementById('appointmentPhone').value,
        status: 'Pending'
    };
    
    appointments.push(appointment);
    saveData();
    displayAppointments();
    updateDashboardStats();
    e.target.reset();
    alert('Appointment booked successfully!');
}

function deleteAppointment(index) {
    if (confirm('Are you sure you want to delete this appointment?')) {
        appointments.splice(index, 1);
        saveData();
        displayAppointments();
        updateDashboardStats();
    }
}

function filterAppointments(status) {
    const tbody = document.getElementById('appointmentTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    let filtered = appointments;
    if (status !== 'all') {
        filtered = appointments.filter(a => {
            if (status === 'pending') return a.status === 'Pending';
            if (status === 'completed') return a.status === 'Completed';
            if (status === 'cancelled') return a.status === 'Cancelled';
            return true;
        });
    }
    
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No appointments found</td></tr>';
        return;
    }
    
    filtered.forEach((a, index) => {
        const apptDate = new Date(a.dateTime);
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${a.id}</td>
            <td>${a.patientName}</td>
            <td>Dr. ${a.doctorName}</td>
            <td>${apptDate.toLocaleDateString()}</td>
            <td>${a.reason}</td>
            <td>${a.status}</td>
            <td>${a.phone}</td>
            <td>
                <button class="btn btn-sm btn-secondary" onclick="deleteAppointment(${appointments.indexOf(a)})">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// ========== REPORTS FUNCTIONS ==========
function loadReportsPage() {
    generateReport();
}

function generateReport() {
    const reportType = document.getElementById('reportType')?.value || 'summary';
    
    updateReportTotals();
    
    if (reportType === 'patient') {
        updatePatientStats();
    } else if (reportType === 'doctor') {
        updateDoctorStats();
    } else if (reportType === 'appointment') {
        updateAppointmentStats();
    }
}

function updateReportTotals() {
    const totalPatientsEl = document.getElementById('reportTotalPatients');
    const totalDoctorsEl = document.getElementById('reportTotalDoctors');
    const totalAppointmentsEl = document.getElementById('reportTotalAppointments');
    const bedOccupancyEl = document.getElementById('reportBedOccupancy');
    
    if (totalPatientsEl) totalPatientsEl.textContent = patients.length;
    if (totalDoctorsEl) totalDoctorsEl.textContent = doctors.length;
    if (totalAppointmentsEl) totalAppointmentsEl.textContent = appointments.length;
    if (bedOccupancyEl) bedOccupancyEl.textContent = Math.round((patients.length / 150) * 100) + '%';
}

function updatePatientStats() {
    const totalEl = document.getElementById('stat_total_patients');
    const admittedEl = document.getElementById('stat_admitted');
    const admittedPctEl = document.getElementById('stat_admitted_pct');
    const dischargedEl = document.getElementById('stat_discharged');
    const dischargedPctEl = document.getElementById('stat_discharged_pct');
    const neuroEl = document.getElementById('stat_neuro');
    const neuroPctEl = document.getElementById('stat_neuro_pct');
    
    const total = patients.length;
    const admitted = Math.round(total * 0.6);
    const discharged = Math.round(total * 0.3);
    const neuro = patients.filter(p => p.problem && p.problem.toLowerCase().includes('neuro')).length;
    
    if (totalEl) totalEl.textContent = total;
    if (admittedEl) admittedEl.textContent = admitted;
    if (admittedPctEl) admittedPctEl.textContent = Math.round((admitted / total) * 100) + '%';
    if (dischargedEl) dischargedEl.textContent = discharged;
    if (dischargedPctEl) dischargedPctEl.textContent = Math.round((discharged / total) * 100) + '%';
    if (neuroEl) neuroEl.textContent = neuro;
    if (neuroPctEl) neuroPctEl.textContent = Math.round((neuro / total) * 100) + '%';
}

function updateDoctorStats() {
    const neuroDoctorsEl = document.getElementById('neuro_doctors');
    const generalDoctorsEl = document.getElementById('general_doctors');
    const surgeryDoctorsEl = document.getElementById('surgery_doctors');
    
    const neuro = doctors.filter(d => d.specialty === 'Neurology').length;
    const general = doctors.filter(d => d.specialty === 'General Medicine').length;
    const surgery = doctors.filter(d => d.specialty === 'Surgery').length;
    
    if (neuroDoctorsEl) neuroDoctorsEl.textContent = neuro || 8;
    if (generalDoctorsEl) generalDoctorsEl.textContent = general || 5;
    if (surgeryDoctorsEl) surgeryDoctorsEl.textContent = surgery || 4;
}

function updateAppointmentStats() {
    const totalEl = document.getElementById('apt_total');
    const completedEl = document.getElementById('apt_completed');
    const pendingEl = document.getElementById('apt_pending');
    const cancelledEl = document.getElementById('apt_cancelled');
    
    const total = appointments.length;
    const completed = appointments.filter(a => a.status === 'Completed').length;
    const pending = appointments.filter(a => a.status === 'Pending').length;
    const cancelled = appointments.filter(a => a.status === 'Cancelled').length;
    
    if (totalEl) totalEl.textContent = total;
    if (completedEl) completedEl.textContent = completed;
    if (pendingEl) pendingEl.textContent = pending;
    if (cancelledEl) cancelledEl.textContent = cancelled;
}

function updateReportDisplay() {
    generateReport();
}

function downloadReport() {
    alert('Report download feature coming soon!');
}

function saveData() {
    localStorage.setItem('patients', JSON.stringify(patients));
    localStorage.setItem('doctors', JSON.stringify(doctors));
    localStorage.setItem('appointments', JSON.stringify(appointments));
}

function loadDashboard() {
    document.getElementById('totalPatients').textContent = patients.length;
    document.getElementById('totalDoctors').textContent = doctors.length;
    const today = new Date().toDateString();
    const todayAppts = appointments.filter(a => new Date(a.dateTime).toDateString() === today);
    document.getElementById('todayAppointments').textContent = todayAppts.length;

    const recentPatients = patients.slice(-5);
    const recentPatientsList = document.getElementById('recentPatients');
    recentPatientsList.innerHTML = '';
    recentPatients.forEach(p => {
        const li = document.createElement('li');
        li.className = 'list-group-item';
        li.textContent = `${p.name} - ${p.problem}`;
        recentPatientsList.appendChild(li);
    });

    const recentAppointments = appointments.slice(-5);
    const recentAppointmentsList = document.getElementById('recentAppointments');
    recentAppointmentsList.innerHTML = '';
    recentAppointments.forEach(a => {
        const li = document.createElement('li');
        li.className = 'list-group-item';
        li.textContent = `${a.patientName} with ${a.doctorName} on ${new Date(a.dateTime).toLocaleString()}`;
        recentAppointmentsList.appendChild(li);
    });
}

function loadPatientsPage() {
    displayPatients();
    document.getElementById('patientForm').addEventListener('submit', addPatient);
    document.getElementById('searchPatient').addEventListener('input', filterPatients);
}

function displayPatients() {
    const tbody = document.getElementById('patientTableBody');
    tbody.innerHTML = '';
    patients.forEach((p, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${p.id}</td>
            <td>${p.name}</td>
            <td>${p.age}</td>
            <td>${p.gender}</td>
            <td>${p.problem}</td>
            <td>${p.contact}</td>
            <td>
                <button class="btn btn-sm btn-warning" onclick="editPatient(${index})">Edit</button>
                <button class="btn btn-sm btn-danger" onclick="deletePatient(${index})">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function addPatient(e) {
    e.preventDefault();
    const patient = {
        id: patients.length + 1,
        name: document.getElementById('patientName').value,
        age: document.getElementById('patientAge').value,
        gender: document.getElementById('patientGender').value,
        problem: document.getElementById('patientProblem').value,
        contact: document.getElementById('patientContact').value
    };
    patients.push(patient);
    saveData();
    displayPatients();
    bootstrap.Modal.getInstance(document.getElementById('addPatientModal')).hide();
    e.target.reset();
}

function editPatient(index) {
    // Implement edit functionality
    alert('Edit functionality not implemented yet');
}

function deletePatient(index) {
    if (confirm('Are you sure you want to delete this patient?')) {
        patients.splice(index, 1);
        saveData();
        displayPatients();
    }
}

function filterPatients() {
    const search = document.getElementById('searchPatient').value.toLowerCase();
    const filtered = patients.filter(p => p.name.toLowerCase().includes(search) || p.problem.toLowerCase().includes(search));
    const tbody = document.getElementById('patientTableBody');
    tbody.innerHTML = '';
    filtered.forEach((p, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${p.id}</td>
            <td>${p.name}</td>
            <td>${p.age}</td>
            <td>${p.gender}</td>
            <td>${p.problem}</td>
            <td>${p.contact}</td>
            <td>
                <button class="btn btn-sm btn-warning" onclick="editPatient(${index})">Edit</button>
                <button class="btn btn-sm btn-danger" onclick="deletePatient(${index})">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function loadDoctorsPage() {
    displayDoctors();
    document.getElementById('doctorForm').addEventListener('submit', addDoctor);
    document.getElementById('searchDoctor').addEventListener('input', filterDoctors);
}

function displayDoctors() {
    const tbody = document.getElementById('doctorTableBody');
    tbody.innerHTML = '';
    doctors.forEach((d, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${d.id}</td>
            <td>${d.name}</td>
            <td>${d.specialty}</td>
            <td>${d.experience}</td>
            <td>${d.contact}</td>
            <td>
                <button class="btn btn-sm btn-warning" onclick="editDoctor(${index})">Edit</button>
                <button class="btn btn-sm btn-danger" onclick="deleteDoctor(${index})">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function addDoctor(e) {
    e.preventDefault();
    const doctor = {
        id: doctors.length + 1,
        name: document.getElementById('doctorName').value,
        specialty: document.getElementById('doctorSpecialty').value,
        experience: document.getElementById('doctorExperience').value,
        contact: document.getElementById('doctorContact').value
    };
    doctors.push(doctor);
    saveData();
    displayDoctors();
    bootstrap.Modal.getInstance(document.getElementById('addDoctorModal')).hide();
    e.target.reset();
}

function editDoctor(index) {
    alert('Edit functionality not implemented yet');
}

function deleteDoctor(index) {
    if (confirm('Are you sure you want to delete this doctor?')) {
        doctors.splice(index, 1);
        saveData();
        displayDoctors();
    }
}

function filterDoctors() {
    const search = document.getElementById('searchDoctor').value.toLowerCase();
    const filtered = doctors.filter(d => d.name.toLowerCase().includes(search) || d.specialty.toLowerCase().includes(search));
    const tbody = document.getElementById('doctorTableBody');
    tbody.innerHTML = '';
    filtered.forEach((d, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${d.id}</td>
            <td>${d.name}</td>
            <td>${d.specialty}</td>
            <td>${d.experience}</td>
            <td>${d.contact}</td>
            <td>
                <button class="btn btn-sm btn-warning" onclick="editDoctor(${index})">Edit</button>
                <button class="btn btn-sm btn-danger" onclick="deleteDoctor(${index})">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function loadAppointmentsPage() {
    populatePatientSelect();
    populateDoctorSelect();
    displayAppointments();
    document.getElementById('appointmentForm').addEventListener('submit', addAppointment);
    document.getElementById('searchAppointment').addEventListener('input', filterAppointments);
    flatpickr("#appointmentDateTime", {
        enableTime: true,
        dateFormat: "Y-m-d H:i",
    });
}

function populatePatientSelect() {
    const select = document.getElementById('appointmentPatient');
    select.innerHTML = '<option value="">Select Patient</option>';
    patients.forEach(p => {
        const option = document.createElement('option');
        option.value = p.id;
        option.textContent = p.name;
        select.appendChild(option);
    });
}

function populateDoctorSelect() {
    const select = document.getElementById('appointmentDoctor');
    select.innerHTML = '<option value="">Select Doctor</option>';
    doctors.forEach(d => {
        const option = document.createElement('option');
        option.value = d.id;
        option.textContent = d.name;
        select.appendChild(option);
    });
}

function displayAppointments() {
    const tbody = document.getElementById('appointmentTableBody');
    tbody.innerHTML = '';
    appointments.forEach((a, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${a.id}</td>
            <td>${a.patientName}</td>
            <td>${a.doctorName}</td>
            <td>${new Date(a.dateTime).toLocaleString()}</td>
            <td>${a.status}</td>
            <td>
                <button class="btn btn-sm btn-warning" onclick="editAppointment(${index})">Edit</button>
                <button class="btn btn-sm btn-danger" onclick="deleteAppointment(${index})">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function addAppointment(e) {
    e.preventDefault();
    const patientId = document.getElementById('appointmentPatient').value;
    const doctorId = document.getElementById('appointmentDoctor').value;
    const patient = patients.find(p => p.id == patientId);
    const doctor = doctors.find(d => d.id == doctorId);
    const appointment = {
        id: appointments.length + 1,
        patientId,
        patientName: patient.name,
        doctorId,
        doctorName: doctor.name,
        dateTime: document.getElementById('appointmentDateTime').value,
        status: document.getElementById('appointmentStatus').value
    };
    appointments.push(appointment);
    saveData();
    displayAppointments();
    bootstrap.Modal.getInstance(document.getElementById('addAppointmentModal')).hide();
    e.target.reset();
}

function editAppointment(index) {
    alert('Edit functionality not implemented yet');
}

function deleteAppointment(index) {
    if (confirm('Are you sure you want to delete this appointment?')) {
        appointments.splice(index, 1);
        saveData();
        displayAppointments();
    }
}

function filterAppointments() {
    const search = document.getElementById('searchAppointment').value.toLowerCase();
    const filtered = appointments.filter(a => a.patientName.toLowerCase().includes(search) || a.doctorName.toLowerCase().includes(search));
    const tbody = document.getElementById('appointmentTableBody');
    tbody.innerHTML = '';
    filtered.forEach((a, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${a.id}</td>
            <td>${a.patientName}</td>
            <td>${a.doctorName}</td>
            <td>${new Date(a.dateTime).toLocaleString()}</td>
            <td>${a.status}</td>
            <td>
                <button class="btn btn-sm btn-warning" onclick="editAppointment(${index})">Edit</button>
                <button class="btn btn-sm btn-danger" onclick="deleteAppointment(${index})">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function loadReportsPage() {
    document.getElementById('reportTotalPatients').textContent = patients.length;
    const maleCount = patients.filter(p => p.gender === 'Male').length;
    const femaleCount = patients.filter(p => p.gender === 'Female').length;
    document.getElementById('reportMalePatients').textContent = maleCount;
    document.getElementById('reportFemalePatients').textContent = femaleCount;

    document.getElementById('reportTotalAppointments').textContent = appointments.length;
    const scheduledCount = appointments.filter(a => a.status === 'Scheduled').length;
    const completedCount = appointments.filter(a => a.status === 'Completed').length;
    document.getElementById('reportScheduledAppointments').textContent = scheduledCount;
    document.getElementById('reportCompletedAppointments').textContent = completedCount;

    const diseaseCount = {};
    patients.forEach(p => {
        diseaseCount[p.problem] = (diseaseCount[p.problem] || 0) + 1;
    });
    const topDiseases = Object.entries(diseaseCount).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const topDiseasesList = document.getElementById('topDiseases');
    topDiseasesList.innerHTML = '';
    topDiseases.forEach(([disease, count]) => {
        const li = document.createElement('li');
        li.className = 'list-group-item';
        li.textContent = `${disease}: ${count}`;
        topDiseasesList.appendChild(li);
    });
}