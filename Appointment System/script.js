// Mobile Navigation Toggle
document.addEventListener('DOMContentLoaded', function() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
        
        // Close menu when clicking on a link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
    
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Set minimum date for appointment booking
    const dateInput = document.getElementById('date');
    if (dateInput) {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        dateInput.min = tomorrow.toISOString().split('T')[0];
    }
    
    // Form validation and submission
    const appointmentForm = document.getElementById('appointmentForm');
    if (appointmentForm) {
        appointmentForm.addEventListener('submit', handleAppointmentSubmission);
    }
    
    // Doctor and specialty synchronization
    const doctorSelect = document.getElementById('doctor');
    const specialtySelect = document.getElementById('specialty');
    
    if (doctorSelect && specialtySelect) {
        doctorSelect.addEventListener('change', function() {
            const selectedDoctor = this.value;
            const specialtyMap = {
                'dr-smith': 'cardiology',
                'dr-johnson': 'dermatology',
                'dr-williams': 'pediatrics',
                'dr-brown': 'orthopedics',
                'dr-davis': 'neurology'
            };
            
            if (specialtyMap[selectedDoctor]) {
                specialtySelect.value = specialtyMap[selectedDoctor];
            }
        });
        
        specialtySelect.addEventListener('change', function() {
            const selectedSpecialty = this.value;
            const doctorOptions = doctorSelect.querySelectorAll('option');
            
            // Reset doctor selection
            doctorSelect.value = '';
            
            // Show only doctors with matching specialty
            doctorOptions.forEach(option => {
                if (option.value === '') return; // Skip placeholder option
                
                const doctorSpecialty = option.textContent.split(' - ')[1];
                if (doctorSpecialty && doctorSpecialty.toLowerCase() === selectedSpecialty.toLowerCase()) {
                    option.style.display = 'block';
                } else if (selectedSpecialty === '') {
                    option.style.display = 'block';
                } else {
                    option.style.display = 'none';
                }
            });
        });
    }
    
    // Fade in animation on scroll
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
    
    // Observe elements for animation
    document.querySelectorAll('.action-card, .service-card, .contact-item').forEach(el => {
        el.classList.add('fade-in');
        observer.observe(el);
    });
});

// Handle appointment form submission
function handleAppointmentSubmission(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const appointmentData = Object.fromEntries(formData);
    
    // Validate form data
    if (!validateAppointmentForm(appointmentData)) {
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
        showMessage('Appointment booked successfully! You will receive a confirmation email shortly.', 'success');
        
        // Store appointment in localStorage for demo purposes
        storeAppointment(appointmentData);
        
        // Reset form
        form.reset();
        
        // Scroll to top of form
        form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 2000);
}

// Validate appointment form
function validateAppointmentForm(data) {
    const errors = [];
    
    // Required field validation
    const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'doctor', 'specialty', 'date', 'time'];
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
        
        // Check if selected date is a weekend (optional business rule)
        const dayOfWeek = selectedDate.getDay();
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            errors.push('Appointments are only available on weekdays');
        }
    }
    
    if (errors.length > 0) {
        showMessage(errors.join('<br>'), 'error');
        return false;
    }
    
    return true;
}

// Email validation helper
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Phone validation helper
function isValidPhone(phone) {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
    return phoneRegex.test(cleanPhone) && cleanPhone.length >= 10;
}

// Show message to user
function showMessage(message, type = 'info') {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.message');
    existingMessages.forEach(msg => msg.remove());
    
    // Create new message element
    const messageEl = document.createElement('div');
    messageEl.className = `message ${type}`;
    messageEl.innerHTML = message;
    
    // Insert message at the top of the appointment form
    const formContainer = document.querySelector('.appointment-form-container');
    if (formContainer) {
        formContainer.insertBefore(messageEl, formContainer.firstChild);
        
        // Auto-remove message after 5 seconds
        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.remove();
            }
        }, 5000);
        
        // Scroll to message
        messageEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

// Store appointment data (demo purposes)
function storeAppointment(appointmentData) {
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    
    const appointment = {
        id: Date.now().toString(),
        ...appointmentData,
        status: 'confirmed',
        createdAt: new Date().toISOString()
    };
    
    appointments.push(appointment);
    localStorage.setItem('appointments', JSON.stringify(appointments));
}

// Get stored appointments
function getAppointments() {
    return JSON.parse(localStorage.getItem('appointments') || '[]');
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Format time for display
function formatTime(timeString) {
    const [hours, minutes] = timeString.split(':');
    const date = new Date();
    date.setHours(parseInt(hours), parseInt(minutes));
    return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    });
}

// Navbar scroll effect
window.addEventListener('scroll', function() {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
        navbar.style.backdropFilter = 'blur(10px)';
    } else {
        navbar.style.backgroundColor = '#FFFFFF';
        navbar.style.backdropFilter = 'none';
    }
});

// Contact form handling
document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.querySelector('.contact-form form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            
            // Show loading state
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;
            
            // Simulate sending message
            setTimeout(() => {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
                
                // Show success message
                alert('Thank you for your message! We will get back to you soon.');
                
                // Reset form
                this.reset();
            }, 1500);
        });
    }
});

// Utility function to get doctor info
function getDoctorInfo(doctorId) {
    const doctors = {
        'dr-smith': {
            name: 'Dr. Sarah Smith',
            specialty: 'Cardiology',
            image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
            experience: '15 years',
            education: 'MD from Harvard Medical School'
        },
        'dr-johnson': {
            name: 'Dr. Michael Johnson',
            specialty: 'Dermatology',
            image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
            experience: '12 years',
            education: 'MD from Johns Hopkins University'
        },
        'dr-williams': {
            name: 'Dr. Emily Williams',
            specialty: 'Pediatrics',
            image: 'https://images.unsplash.com/photo-1594824804732-ca8db7531fae?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
            experience: '10 years',
            education: 'MD from Stanford University'
        },
        'dr-brown': {
            name: 'Dr. David Brown',
            specialty: 'Orthopedics',
            image: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
            experience: '18 years',
            education: 'MD from Mayo Clinic'
        },
        'dr-davis': {
            name: 'Dr. Lisa Davis',
            specialty: 'Neurology',
            image: 'https://images.unsplash.com/photo-1559757175-0eb30cd8c063?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
            experience: '14 years',
            education: 'MD from UCLA Medical School'
        }
    };
    
    return doctors[doctorId] || null;
}
