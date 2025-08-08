// Authentication functionality
document.addEventListener('DOMContentLoaded', function() {
    // Tab switching functionality
    const authTabs = document.querySelectorAll('.auth-tab');
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    
    authTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const tabType = this.getAttribute('data-tab');
            
            // Remove active class from all tabs
            authTabs.forEach(t => t.classList.remove('active'));
            // Add active class to clicked tab
            this.classList.add('active');
            
            // Show/hide forms
            if (tabType === 'login') {
                loginForm.classList.remove('hidden');
                signupForm.classList.add('hidden');
            } else {
                loginForm.classList.add('hidden');
                signupForm.classList.remove('hidden');
            }
        });
    });
    
    // Form submissions
    const loginFormElement = document.getElementById('loginFormElement');
    const signupFormElement = document.getElementById('signupFormElement');
    
    if (loginFormElement) {
        loginFormElement.addEventListener('submit', handleLogin);
    }
    
    if (signupFormElement) {
        signupFormElement.addEventListener('submit', handleSignup);
    }
    
    // Social login buttons
    const socialBtns = document.querySelectorAll('.social-btn');
    socialBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const provider = this.classList.contains('google-btn') ? 'Google' : 'Facebook';
            handleSocialLogin(provider);
        });
    });
    
    // Password strength indicator for signup
    const signupPassword = document.getElementById('signupPassword');
    if (signupPassword) {
        signupPassword.addEventListener('input', function() {
            checkPasswordStrength(this.value);
        });
    }
    
    // Password confirmation validation
    const confirmPassword = document.getElementById('confirmPassword');
    if (confirmPassword) {
        confirmPassword.addEventListener('input', function() {
            validatePasswordConfirmation();
        });
    }
    
    // Check if user is already logged in
    checkAuthStatus();
});

// Handle login form submission
function handleLogin(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const loginData = Object.fromEntries(formData);
    
    // Validate login form
    if (!validateLoginForm(loginData)) {
        return;
    }
    
    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Signing In...';
    submitBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        // Reset button state
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        
        // Check credentials (demo purposes)
        if (authenticateUser(loginData.email, loginData.password)) {
            // Store user session
            const userData = {
                email: loginData.email,
                firstName: 'John',
                lastName: 'Doe',
                phone: '+1 (555) 123-4567',
                dateOfBirth: '1990-05-15',
                gender: 'male',
                loginTime: new Date().toISOString()
            };
            
            localStorage.setItem('currentUser', JSON.stringify(userData));
            localStorage.setItem('isLoggedIn', 'true');
            
            showAuthMessage('Login successful! Redirecting to dashboard...', 'success');
            
            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        } else {
            showAuthMessage('Invalid email or password. Please try again.', 'error');
        }
    }, 1500);
}

// Handle signup form submission
function handleSignup(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const signupData = Object.fromEntries(formData);
    
    // Validate signup form
    if (!validateSignupForm(signupData)) {
        return;
    }
    
    // Show loading state
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Creating Account...';
    submitBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        // Reset button state
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        
        // Create user account
        createUserAccount(signupData);
        
        showAuthMessage('Account created successfully! Please sign in to continue.', 'success');
        
        // Switch to login tab
        setTimeout(() => {
            document.querySelector('.auth-tab[data-tab="login"]').click();
            
            // Pre-fill email in login form
            document.getElementById('loginEmail').value = signupData.email;
        }, 2000);
    }, 2000);
}

// Validate login form
function validateLoginForm(data) {
    const errors = [];
    
    if (!data.email || !isValidEmail(data.email)) {
        errors.push('Please enter a valid email address');
    }
    
    if (!data.password || data.password.length < 6) {
        errors.push('Password must be at least 6 characters long');
    }
    
    if (errors.length > 0) {
        showAuthMessage(errors.join('<br>'), 'error');
        return false;
    }
    
    return true;
}

// Validate signup form
function validateSignupForm(data) {
    const errors = [];
    
    // Required fields
    const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'password', 'dateOfBirth', 'gender'];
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
    
    // Password validation
    if (data.password && data.password.length < 8) {
        errors.push('Password must be at least 8 characters long');
    }
    
    if (data.password && !isStrongPassword(data.password)) {
        errors.push('Password must contain at least one uppercase letter, one lowercase letter, and one number');
    }
    
    // Password confirmation
    if (data.password !== data.confirmPassword) {
        errors.push('Passwords do not match');
    }
    
    // Age validation
    if (data.dateOfBirth) {
        const age = calculateAge(data.dateOfBirth);
        if (age < 13) {
            errors.push('You must be at least 13 years old to create an account');
        }
    }
    
    // Terms acceptance
    if (!data.terms) {
        errors.push('You must agree to the Terms of Service and Privacy Policy');
    }
    
    if (errors.length > 0) {
        showAuthMessage(errors.join('<br>'), 'error');
        return false;
    }
    
    return true;
}

// Authenticate user (demo purposes)
function authenticateUser(email, password) {
    // In a real application, this would make an API call to verify credentials
    // For demo purposes, we'll accept any email with password "password123"
    const demoUsers = [
        { email: 'john.doe@email.com', password: 'password123' },
        { email: 'jane.smith@email.com', password: 'password123' },
        { email: 'demo@medicare.com', password: 'demo123' }
    ];
    
    return demoUsers.some(user => user.email === email && user.password === password) || password === 'password123';
}

// Create user account (demo purposes)
function createUserAccount(userData) {
    // In a real application, this would make an API call to create the account
    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    
    const newUser = {
        id: Date.now().toString(),
        ...userData,
        createdAt: new Date().toISOString(),
        isActive: true
    };
    
    // Remove password from stored data for security
    delete newUser.password;
    delete newUser.confirmPassword;
    
    users.push(newUser);
    localStorage.setItem('registeredUsers', JSON.stringify(users));
}

// Check password strength
function checkPasswordStrength(password) {
    const strengthIndicator = document.getElementById('passwordStrength');
    if (!strengthIndicator) {
        // Create strength indicator if it doesn't exist
        const indicator = document.createElement('div');
        indicator.id = 'passwordStrength';
        indicator.className = 'password-strength';
        document.getElementById('signupPassword').parentNode.appendChild(indicator);
    }
    
    const strength = calculatePasswordStrength(password);
    const indicator = document.getElementById('passwordStrength');
    
    indicator.className = `password-strength ${strength.level}`;
    indicator.textContent = strength.text;
}

// Calculate password strength
function calculatePasswordStrength(password) {
    let score = 0;
    
    if (password.length >= 8) score++;
    if (password.match(/[a-z]/)) score++;
    if (password.match(/[A-Z]/)) score++;
    if (password.match(/[0-9]/)) score++;
    if (password.match(/[^a-zA-Z0-9]/)) score++;
    
    switch (score) {
        case 0:
        case 1:
            return { level: 'weak', text: 'Weak password' };
        case 2:
        case 3:
            return { level: 'medium', text: 'Medium strength' };
        case 4:
        case 5:
            return { level: 'strong', text: 'Strong password' };
        default:
            return { level: 'weak', text: 'Weak password' };
    }
}

// Validate password confirmation
function validatePasswordConfirmation() {
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const confirmInput = document.getElementById('confirmPassword');
    
    if (confirmPassword && password !== confirmPassword) {
        confirmInput.setCustomValidity('Passwords do not match');
        confirmInput.classList.add('error');
    } else {
        confirmInput.setCustomValidity('');
        confirmInput.classList.remove('error');
    }
}

// Check if password is strong
function isStrongPassword(password) {
    return password.length >= 8 && 
           password.match(/[a-z]/) && 
           password.match(/[A-Z]/) && 
           password.match(/[0-9]/);
}

// Calculate age from date of birth
function calculateAge(dateOfBirth) {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    
    return age;
}

// Toggle password visibility
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const toggle = input.parentNode.querySelector('.password-toggle i');
    
    if (input.type === 'password') {
        input.type = 'text';
        toggle.classList.remove('fa-eye');
        toggle.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        toggle.classList.remove('fa-eye-slash');
        toggle.classList.add('fa-eye');
    }
}

// Handle social login
function handleSocialLogin(provider) {
    // In a real application, this would integrate with OAuth providers
    alert(`${provider} login integration would be implemented here. For demo purposes, this will log you in as a demo user.`);
    
    // Simulate successful social login
    const userData = {
        email: `demo@${provider.toLowerCase()}.com`,
        firstName: 'Demo',
        lastName: 'User',
        phone: '+1 (555) 123-4567',
        dateOfBirth: '1990-01-01',
        gender: 'other',
        loginTime: new Date().toISOString(),
        provider: provider
    };
    
    localStorage.setItem('currentUser', JSON.stringify(userData));
    localStorage.setItem('isLoggedIn', 'true');
    
    showAuthMessage(`${provider} login successful! Redirecting to dashboard...`, 'success');
    
    setTimeout(() => {
        window.location.href = 'dashboard.html';
    }, 1500);
}

// Show authentication message
function showAuthMessage(message, type = 'info') {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.auth-message');
    existingMessages.forEach(msg => msg.remove());
    
    // Create new message element
    const messageEl = document.createElement('div');
    messageEl.className = `message auth-message ${type}`;
    messageEl.innerHTML = message;
    
    // Insert message at the top of the active form
    const activeForm = document.querySelector('.auth-form-container:not(.hidden)');
    if (activeForm) {
        activeForm.insertBefore(messageEl, activeForm.firstChild);
        
        // Auto-remove message after 5 seconds for non-success messages
        if (type !== 'success') {
            setTimeout(() => {
                if (messageEl.parentNode) {
                    messageEl.remove();
                }
            }, 5000);
        }
    }
}

// Check authentication status
function checkAuthStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const currentUser = localStorage.getItem('currentUser');
    
    if (isLoggedIn === 'true' && currentUser) {
        // User is already logged in, redirect to dashboard
        window.location.href = 'dashboard.html';
    }
}

// Logout function
function logout() {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('isLoggedIn');
    window.location.href = 'index.html';
}

// Forgot password functionality
document.addEventListener('DOMContentLoaded', function() {
    const forgotPasswordLink = document.querySelector('.forgot-password');
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', function(e) {
            e.preventDefault();
            
            const email = prompt('Please enter your email address:');
            if (email && isValidEmail(email)) {
                // Simulate sending reset email
                alert('Password reset instructions have been sent to your email address.');
            } else if (email) {
                alert('Please enter a valid email address.');
            }
        });
    }
});
