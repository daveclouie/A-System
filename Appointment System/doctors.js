// Doctors page functionality
document.addEventListener('DOMContentLoaded', function() {
    // Filter functionality
    const filterBtns = document.querySelectorAll('.filter-btn');
    const doctorCards = document.querySelectorAll('.doctor-card');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            
            const specialty = this.getAttribute('data-specialty');
            
            doctorCards.forEach(card => {
                if (specialty === 'all' || card.getAttribute('data-specialty') === specialty) {
                    card.style.display = 'block';
                    card.classList.add('fade-in');
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
    
    // Modal functionality
    const modal = document.getElementById('bookingModal');
    const bookBtns = document.querySelectorAll('.book-btn');
    const closeBtn = document.querySelector('.close');
    const cancelBtn = document.querySelector('.cancel-btn');
    
    // Open modal when book button is clicked
    bookBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const doctorId = this.getAttribute('data-doctor');
            openBookingModal(doctorId);
        });
    });
    
    // Close modal
    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    
    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });
    
    // Handle quick booking form submission
    const quickBookingForm = document.getElementById('quickBookingForm');
    quickBookingForm.addEventListener('submit', handleQuickBooking);
    
    // View profile buttons
    const viewProfileBtns = document.querySelectorAll('.view-profile-btn');
    viewProfileBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const doctorId = this.getAttribute('data-doctor');
            showDoctorProfile(doctorId);
        });
    });
    
    // Set minimum date for modal date input
    const modalDateInput = document.getElementById('modalDate');
    if (modalDateInput) {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        modalDateInput.min = tomorrow.toISOString().split('T')[0];
    }
});

// Open booking modal with doctor information
function openBookingModal(doctorId) {
    const doctorInfo = getDoctorInfo(doctorId);
    if (!doctorInfo) return;
    
    // Populate modal with doctor information
    document.getElementById('modalDoctorImage').src = doctorInfo.image;
    document.getElementById('modalDoctorName').textContent = doctorInfo.name;
    document.getElementById('modalDoctorSpecialty').textContent = doctorInfo.specialty;
    document.getElementById('modalDoctorId').value = doctorId;
    document.getElementById('modalSpecialty').value = doctorInfo.specialty.toLowerCase();
    
    // Show modal
    const modal = document.getElementById('bookingModal');
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
    
    // Focus on first input
    setTimeout(() => {
        document.getElementById('modalFirstName').focus();
    }, 100);
}

// Close modal
function closeModal() {
    const modal = document.getElementById('bookingModal');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
    
    // Reset form
    document.getElementById('quickBookingForm').reset();
    
    // Remove any existing messages
    const existingMessages = modal.querySelectorAll('.message');
    existingMessages.forEach(msg => msg.remove());
}

// Handle quick booking form submission
function handleQuickBooking(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const appointmentData = Object.fromEntries(formData);
    
    // Validate form data
    if (!validateQuickBookingForm(appointmentData)) {
        return;
    }
    
    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Booking...';
    submitBtn.disabled = true;
    submitBtn.classList.add('loading');
    
    // Simulate API call
    setTimeout(() => {
        // Reset button state
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        submitBtn.classList.remove('loading');
        
        // Show success message
        showModalMessage('Appointment booked successfully! You will receive a confirmation email shortly.', 'success');
        
        // Store appointment
        storeAppointment(appointmentData);
        
        // Close modal after a delay
        setTimeout(() => {
            closeModal();
        }, 2000);
    }, 1500);
}

// Validate quick booking form
function validateQuickBookingForm(data) {
    const errors = [];
    
    // Required field validation
    const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'date', 'time'];
    requiredFields.forEach(field => {
        if (!data[field] || data[field].trim() === '') {
            errors.push(`${field.charAt(0).toUpperCase() + field.slice(1)} is required`);
        }
    });
    
    // Email validation
    if (data.email && !isValidEmail(data.email)) {
        errors.push('Please enter a valid email address');
    }
    
    // Phone validation
    if (data.phone && !isValidPhone(data.phone)) {
        errors.push('Please enter a valid phone number');
    }
    
    // Date validation
    if (data.date) {
        const selectedDate = new Date(data.date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (selectedDate <= today) {
            errors.push('Please select a future date');
        }
    }
    
    if (errors.length > 0) {
        showModalMessage(errors.join('<br>'), 'error');
        return false;
    }
    
    return true;
}

// Show message in modal
function showModalMessage(message, type = 'info') {
    // Remove existing messages
    const modal = document.getElementById('bookingModal');
    const existingMessages = modal.querySelectorAll('.message');
    existingMessages.forEach(msg => msg.remove());
    
    // Create new message element
    const messageEl = document.createElement('div');
    messageEl.className = `message ${type}`;
    messageEl.innerHTML = message;
    
    // Insert message at the top of the modal body
    const modalBody = modal.querySelector('.modal-body');
    modalBody.insertBefore(messageEl, modalBody.firstChild);
    
    // Auto-remove message after 5 seconds for non-success messages
    if (type !== 'success') {
        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.remove();
            }
        }, 5000);
    }
}

// Show doctor profile (placeholder functionality)
function showDoctorProfile(doctorId) {
    const doctorInfo = getDoctorInfo(doctorId);
    if (!doctorInfo) return;
    
    // For now, show an alert with doctor information
    // In a real application, this would open a detailed profile page or modal
    const profileInfo = `
Doctor Profile:
Name: ${doctorInfo.name}
Specialty: ${doctorInfo.specialty}
Experience: ${doctorInfo.experience}
Education: ${doctorInfo.education}

This would typically open a detailed profile page with more information about the doctor's background, certifications, patient reviews, and available services.
    `;
    
    alert(profileInfo);
}

// Search functionality (if search input is added later)
function searchDoctors(query) {
    const doctorCards = document.querySelectorAll('.doctor-card');
    const searchTerm = query.toLowerCase();
    
    doctorCards.forEach(card => {
        const doctorName = card.querySelector('h3').textContent.toLowerCase();
        const specialty = card.querySelector('.specialty').textContent.toLowerCase();
        
        if (doctorName.includes(searchTerm) || specialty.includes(searchTerm)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Sort doctors functionality
function sortDoctors(criteria) {
    const doctorsGrid = document.querySelector('.doctors-grid');
    const doctorCards = Array.from(document.querySelectorAll('.doctor-card'));
    
    doctorCards.sort((a, b) => {
        switch (criteria) {
            case 'name':
                const nameA = a.querySelector('h3').textContent;
                const nameB = b.querySelector('h3').textContent;
                return nameA.localeCompare(nameB);
            
            case 'specialty':
                const specialtyA = a.querySelector('.specialty').textContent;
                const specialtyB = b.querySelector('.specialty').textContent;
                return specialtyA.localeCompare(specialtyB);
            
            case 'experience':
                const expA = parseInt(a.querySelector('.experience').textContent);
                const expB = parseInt(b.querySelector('.experience').textContent);
                return expB - expA; // Descending order
            
            case 'rating':
                const ratingA = parseFloat(a.querySelector('.detail-item:last-child span').textContent);
                const ratingB = parseFloat(b.querySelector('.detail-item:last-child span').textContent);
                return ratingB - ratingA; // Descending order
            
            default:
                return 0;
        }
    });
    
    // Clear and re-append sorted cards
    doctorsGrid.innerHTML = '';
    doctorCards.forEach(card => doctorsGrid.appendChild(card));
}

// Animation for doctor cards on scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

// Observe doctor cards for animation
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.doctor-card').forEach(card => {
        card.classList.add('fade-in');
        observer.observe(card);
    });
});

// Update doctor availability status (simulated)
function updateDoctorAvailability() {
    const statusElements = document.querySelectorAll('.doctor-status');
    
    statusElements.forEach(status => {
        // Simulate random availability changes
        const isAvailable = Math.random() > 0.3; // 70% chance of being available
        
        if (isAvailable) {
            status.textContent = 'Available';
            status.className = 'doctor-status available';
        } else {
            status.textContent = 'Busy';
            status.className = 'doctor-status busy';
        }
    });
}

// Update availability every 30 seconds (for demo purposes)
setInterval(updateDoctorAvailability, 30000);
