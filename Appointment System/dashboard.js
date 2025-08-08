// Dashboard functionality
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    if (!checkDashboardAuth()) {
        return;
    }
    
    // Initialize dashboard
    initializeDashboard();
    
    // Load dashboard data
    loadDashboardData();
    
    // Set up event listeners
    setupEventListeners();
    
    // User dropdown functionality
    setupUserDropdown();
});

// Check dashboard authentication
function checkDashboardAuth() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const currentUser = localStorage.getItem('currentUser');
    
    if (isLoggedIn !== 'true' || !currentUser) {
        // Redirect to login page
        window.location.href = 'login.html';
        return false;
    }
    
    return true;
}

// Initialize dashboard with user data
function initializeDashboard() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (currentUser) {
        // Update user name in navigation and welcome message
        const userName = document.getElementById('userName');
        const dashboardUserName = document.getElementById('dashboardUserName');
        
        if (userName) {
            userName.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
        }
        
        if (dashboardUserName) {
            dashboardUserName.textContent = currentUser.firstName;
        }
    }
}

// Load dashboard data
function loadDashboardData() {
    loadUpcomingAppointments();
    loadRecentRecords();
    loadMessages();
    loadPrescriptions();
    updateStatistics();
}

// Load upcoming appointments
function loadUpcomingAppointments() {
    const appointments = getAppointments();
    const upcomingAppointments = appointments
        .filter(apt => new Date(apt.date) >= new Date())
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, 3);
    
    const container = document.getElementById('upcomingAppointments');
    
    if (upcomingAppointments.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-calendar-plus"></i>
                <p>No upcoming appointments</p>
                <button class="btn btn-primary btn-sm" onclick="showBookingModal()">Book Appointment</button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = upcomingAppointments.map(appointment => `
        <div class="appointment-item" onclick="showAppointmentDetails('${appointment.id}')">
            <div class="appointment-info">
                <div class="appointment-doctor">
                    <i class="fas fa-user-md"></i>
                    <span>${getDoctorInfo(appointment.doctor)?.name || 'Unknown Doctor'}</span>
                </div>
                <div class="appointment-datetime">
                    <i class="fas fa-calendar"></i>
                    <span>${formatDate(appointment.date)} at ${formatTime(appointment.time)}</span>
                </div>
                <div class="appointment-type">
                    <i class="fas fa-stethoscope"></i>
                    <span>${appointment.specialty || 'General Consultation'}</span>
                </div>
            </div>
            <div class="appointment-status">
                <span class="status-badge ${appointment.status || 'confirmed'}">${appointment.status || 'Confirmed'}</span>
            </div>
        </div>
    `).join('');
}

// Load recent medical records
function loadRecentRecords() {
    const records = getDemoMedicalRecords();
    const container = document.getElementById('recentRecords');
    
    container.innerHTML = records.slice(0, 3).map(record => `
        <div class="record-item" onclick="showRecordDetails('${record.id}')">
            <div class="record-icon">
                <i class="fas ${getRecordIcon(record.type)}"></i>
            </div>
            <div class="record-info">
                <h4>${record.title}</h4>
                <p>${record.doctor} • ${formatDate(record.date)}</p>
                <span class="record-type">${record.type}</span>
            </div>
        </div>
    `).join('');
}

// Load messages
function loadMessages() {
    const messages = getDemoMessages();
    const container = document.getElementById('messagesList');
    
    container.innerHTML = messages.slice(0, 3).map(message => `
        <div class="message-item ${message.unread ? 'unread' : ''}" onclick="showMessageDetails('${message.id}')">
            <div class="message-avatar">
                <i class="fas fa-user-md"></i>
            </div>
            <div class="message-content">
                <div class="message-header">
                    <span class="message-sender">${message.sender}</span>
                    <span class="message-time">${formatRelativeTime(message.date)}</span>
                </div>
                <p class="message-preview">${message.preview}</p>
            </div>
            ${message.unread ? '<div class="unread-indicator"></div>' : ''}
        </div>
    `).join('');
}

// Load prescriptions
function loadPrescriptions() {
    const prescriptions = getDemoPrescriptions();
    const container = document.getElementById('prescriptionsList');
    
    container.innerHTML = prescriptions.slice(0, 3).map(prescription => `
        <div class="prescription-item" onclick="showPrescriptionDetails('${prescription.id}')">
            <div class="prescription-info">
                <h4>${prescription.medication}</h4>
                <p>${prescription.dosage} • ${prescription.frequency}</p>
                <span class="prescription-doctor">Prescribed by ${prescription.doctor}</span>
            </div>
            <div class="prescription-status">
                <span class="status-badge ${prescription.status}">${prescription.status}</span>
                <span class="refills-left">${prescription.refillsLeft} refills left</span>
            </div>
        </div>
    `).join('');
}

// Update statistics
function updateStatistics() {
    const appointments = getAppointments();
    const upcomingCount = appointments.filter(apt => new Date(apt.date) >= new Date()).length;
    
    document.getElementById('upcomingCount').textContent = upcomingCount;
    document.getElementById('recordsCount').textContent = getDemoMedicalRecords().length;
    document.getElementById('prescriptionsCount').textContent = getDemoPrescriptions().filter(p => p.status === 'active').length;
}

// Setup event listeners
function setupEventListeners() {
    // Modal close buttons
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            this.closest('.modal').style.display = 'none';
        });
    });
    
    // Cancel buttons
    document.querySelectorAll('.cancel-btn').forEach(cancelBtn => {
        cancelBtn.addEventListener('click', function() {
            this.closest('.modal').style.display = 'none';
        });
    });
    
    // Reschedule form
    const rescheduleForm = document.getElementById('rescheduleForm');
    if (rescheduleForm) {
        rescheduleForm.addEventListener('submit', handleReschedule);
    }
    
    // Set minimum date for reschedule
    const newDateInput = document.getElementById('newDate');
    if (newDateInput) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        newDateInput.min = tomorrow.toISOString().split('T')[0];
    }
}

// Setup user dropdown
function setupUserDropdown() {
    const userBtn = document.querySelector('.user-btn');
    const dropdownContent = document.querySelector('.dropdown-content');
    
    if (userBtn && dropdownContent) {
        userBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            dropdownContent.classList.toggle('show');
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', function() {
            dropdownContent.classList.remove('show');
        });
    }
}

// Show appointment details
function showAppointmentDetails(appointmentId) {
    const appointments = getAppointments();
    const appointment = appointments.find(apt => apt.id === appointmentId);
    
    if (!appointment) return;
    
    const doctorInfo = getDoctorInfo(appointment.doctor);
    const modal = document.getElementById('appointmentModal');
    const detailsContainer = document.getElementById('appointmentDetails');
    
    detailsContainer.innerHTML = `
        <div class="appointment-detail-card">
            <div class="detail-header">
                <h3>Appointment with ${doctorInfo?.name || 'Unknown Doctor'}</h3>
                <span class="status-badge ${appointment.status || 'confirmed'}">${appointment.status || 'Confirmed'}</span>
            </div>
            <div class="detail-content">
                <div class="detail-row">
                    <span class="label">Date & Time:</span>
                    <span class="value">${formatDate(appointment.date)} at ${formatTime(appointment.time)}</span>
                </div>
                <div class="detail-row">
                    <span class="label">Specialty:</span>
                    <span class="value">${appointment.specialty || 'General Consultation'}</span>
                </div>
                <div class="detail-row">
                    <span class="label">Doctor:</span>
                    <span class="value">${doctorInfo?.name || 'Unknown Doctor'}</span>
                </div>
                <div class="detail-row">
                    <span class="label">Patient:</span>
                    <span class="value">${appointment.firstName} ${appointment.lastName}</span>
                </div>
                <div class="detail-row">
                    <span class="label">Contact:</span>
                    <span class="value">${appointment.phone}</span>
                </div>
                ${appointment.reason ? `
                <div class="detail-row">
                    <span class="label">Reason:</span>
                    <span class="value">${appointment.reason}</span>
                </div>
                ` : ''}
            </div>
        </div>
    `;
    
    // Store current appointment ID for reschedule/cancel
    modal.setAttribute('data-appointment-id', appointmentId);
    modal.style.display = 'block';
}

// Reschedule appointment
function rescheduleAppointment() {
    const appointmentModal = document.getElementById('appointmentModal');
    const rescheduleModal = document.getElementById('rescheduleModal');
    
    appointmentModal.style.display = 'none';
    rescheduleModal.style.display = 'block';
    
    // Copy appointment ID
    const appointmentId = appointmentModal.getAttribute('data-appointment-id');
    rescheduleModal.setAttribute('data-appointment-id', appointmentId);
}

// Handle reschedule form submission
function handleReschedule(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const rescheduleData = Object.fromEntries(formData);
    const modal = document.getElementById('rescheduleModal');
    const appointmentId = modal.getAttribute('data-appointment-id');
    
    // Validate new date/time
    const newDate = new Date(rescheduleData.newDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (newDate <= today) {
        alert('Please select a future date');
        return;
    }
    
    // Update appointment
    const appointments = getAppointments();
    const appointmentIndex = appointments.findIndex(apt => apt.id === appointmentId);
    
    if (appointmentIndex !== -1) {
        appointments[appointmentIndex].date = rescheduleData.newDate;
        appointments[appointmentIndex].time = rescheduleData.newTime;
        appointments[appointmentIndex].status = 'rescheduled';
        
        localStorage.setItem('appointments', JSON.stringify(appointments));
        
        // Show success message
        alert('Appointment rescheduled successfully!');
        
        // Refresh dashboard
        loadDashboardData();
        
        // Close modal
        modal.style.display = 'none';
        form.reset();
    }
}

// Cancel appointment
function cancelAppointment() {
    const modal = document.getElementById('appointmentModal');
    const appointmentId = modal.getAttribute('data-appointment-id');
    
    if (confirm('Are you sure you want to cancel this appointment?')) {
        const appointments = getAppointments();
        const appointmentIndex = appointments.findIndex(apt => apt.id === appointmentId);
        
        if (appointmentIndex !== -1) {
            appointments[appointmentIndex].status = 'cancelled';
            localStorage.setItem('appointments', JSON.stringify(appointments));
            
            alert('Appointment cancelled successfully.');
            
            // Refresh dashboard
            loadDashboardData();
            
            // Close modal
            modal.style.display = 'none';
        }
    }
}

// Demo data functions
function getDemoMedicalRecords() {
    return [
        {
            id: '1',
            title: 'Annual Physical Examination',
            doctor: 'Dr. Sarah Smith',
            date: '2024-07-15',
            type: 'Checkup',
            summary: 'Routine annual physical examination. All vital signs normal.'
        },
        {
            id: '2',
            title: 'Blood Test Results',
            doctor: 'Dr. Michael Johnson',
            date: '2024-07-10',
            type: 'Lab Results',
            summary: 'Complete blood count and metabolic panel. Results within normal range.'
        },
        {
            id: '3',
            title: 'Cardiology Consultation',
            doctor: 'Dr. Sarah Smith',
            date: '2024-06-28',
            type: 'Consultation',
            summary: 'Follow-up cardiology consultation. EKG normal, blood pressure stable.'
        },
        {
            id: '4',
            title: 'X-Ray Report',
            doctor: 'Dr. David Brown',
            date: '2024-06-20',
            type: 'Imaging',
            summary: 'Chest X-ray shows clear lungs, no abnormalities detected.'
        }
    ];
}

function getDemoMessages() {
    return [
        {
            id: '1',
            sender: 'Dr. Sarah Smith',
            preview: 'Your recent test results are available. Please review them in your portal.',
            date: '2024-08-04T10:30:00Z',
            unread: true
        },
        {
            id: '2',
            sender: 'MediCare Clinic',
            preview: 'Reminder: Your appointment is scheduled for tomorrow at 2:00 PM.',
            date: '2024-08-03T14:15:00Z',
            unread: true
        },
        {
            id: '3',
            sender: 'Dr. Michael Johnson',
            preview: 'Thank you for your visit today. Follow the prescribed treatment plan.',
            date: '2024-08-01T16:45:00Z',
            unread: false
        }
    ];
}

function getDemoPrescriptions() {
    return [
        {
            id: '1',
            medication: 'Lisinopril 10mg',
            dosage: '10mg',
            frequency: 'Once daily',
            doctor: 'Dr. Sarah Smith',
            status: 'active',
            refillsLeft: 2,
            expiryDate: '2024-12-15'
        },
        {
            id: '2',
            medication: 'Metformin 500mg',
            dosage: '500mg',
            frequency: 'Twice daily',
            doctor: 'Dr. Emily Williams',
            status: 'active',
            refillsLeft: 1,
            expiryDate: '2024-11-30'
        },
        {
            id: '3',
            medication: 'Vitamin D3 1000IU',
            dosage: '1000IU',
            frequency: 'Once daily',
            doctor: 'Dr. Sarah Smith',
            status: 'active',
            refillsLeft: 3,
            expiryDate: '2025-01-20'
        }
    ];
}

// Utility functions
function getRecordIcon(type) {
    const icons = {
        'Checkup': 'fa-stethoscope',
        'Lab Results': 'fa-vial',
        'Consultation': 'fa-comments',
        'Imaging': 'fa-x-ray',
        'Prescription': 'fa-prescription-bottle-alt'
    };
    return icons[type] || 'fa-file-medical';
}

function formatRelativeTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    return date.toLocaleDateString();
}

// Placeholder functions for modal actions
function showBookingModal() {
    window.location.href = 'index.html#appointment';
}

function showAllAppointments() {
    alert('This would show a detailed appointments page with all past and upcoming appointments.');
}

function showAllRecords() {
    alert('This would show a detailed medical records page with all patient records.');
}

function showAllMessages() {
    alert('This would show a detailed messages page for secure communication with healthcare providers.');
}

function showAllPrescriptions() {
    alert('This would show a detailed prescriptions page with all current and past prescriptions.');
}

function showProfile() {
    alert('This would show the patient profile page where users can update their personal information.');
}

function showSettings() {
    alert('This would show the settings page where users can manage their account preferences.');
}

function updateHealthData() {
    alert('This would allow patients to input their latest health metrics like weight, blood pressure, etc.');
}

function showRecordDetails(recordId) {
    const records = getDemoMedicalRecords();
    const record = records.find(r => r.id === recordId);
    if (record) {
        alert(`Record Details:\n\nTitle: ${record.title}\nDoctor: ${record.doctor}\nDate: ${formatDate(record.date)}\nType: ${record.type}\n\nSummary: ${record.summary}`);
    }
}

function showMessageDetails(messageId) {
    const messages = getDemoMessages();
    const message = messages.find(m => m.id === messageId);
    if (message) {
        alert(`Message from ${message.sender}:\n\n${message.preview}\n\nSent: ${formatDate(message.date)}`);
    }
}

function showPrescriptionDetails(prescriptionId) {
    const prescriptions = getDemoPrescriptions();
    const prescription = prescriptions.find(p => p.id === prescriptionId);
    if (prescription) {
        alert(`Prescription Details:\n\nMedication: ${prescription.medication}\nDosage: ${prescription.dosage}\nFrequency: ${prescription.frequency}\nPrescribed by: ${prescription.doctor}\nRefills Left: ${prescription.refillsLeft}\nExpiry: ${formatDate(prescription.expiryDate)}`);
    }
}
