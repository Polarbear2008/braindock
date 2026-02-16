// Feedback page logic with enhanced animations
console.log('📝 Feedback page loaded');

const form = document.getElementById('feedback-form');
const submitBtn = document.getElementById('submit-btn');
const skipBtn = document.getElementById('skip-btn');
const textarea = document.getElementById('additional-feedback');
const charCount = document.getElementById('char-count');
const formContainer = document.getElementById('feedback-form-container');
const thankYouContainer = document.getElementById('thank-you-container');

// Handle radio button selection with animations
const reasonOptions = document.querySelectorAll('.reason-option');
const radioButtons = document.querySelectorAll('input[name="reason"]');

radioButtons.forEach(radio => {
    radio.addEventListener('change', () => {
        // Remove selected styling from all options
        reasonOptions.forEach(option => {
            option.classList.remove('border-primary', 'bg-primary/10', 'shadow-soft');
            option.classList.add('border-border');
        });

        // Add selected styling to the checked option
        const selectedOption = radio.closest('.reason-option');
        if (selectedOption) {
            selectedOption.classList.remove('border-border');
            selectedOption.classList.add('border-primary', 'bg-primary/10', 'shadow-soft');

            // Add a subtle scale animation
            selectedOption.style.transform = 'scale(1.02)';
            setTimeout(() => {
                selectedOption.style.transform = '';
            }, 200);
        }

        // Enable submit button when a reason is selected
        submitBtn.disabled = false;
    });
});

// Make the entire option clickable
reasonOptions.forEach(option => {
    option.addEventListener('click', (e) => {
        if (e.target.tagName !== 'INPUT') {
            const radio = option.querySelector('input[type="radio"]');
            if (radio) {
                radio.checked = true;
                radio.dispatchEvent(new Event('change'));
            }
        }
    });
});

// Character counter for textarea with color feedback
textarea.addEventListener('input', () => {
    const length = textarea.value.length;
    charCount.textContent = length;

    if (length > 450) {
        charCount.classList.add('text-destructive', 'font-semibold');
        charCount.classList.remove('text-muted-foreground');
    } else {
        charCount.classList.remove('text-destructive', 'font-semibold');
        charCount.classList.add('text-muted-foreground');
    }
});

// Handle form submission
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const selectedReason = document.querySelector('input[name="reason"]:checked');
    if (!selectedReason) {
        return;
    }

    const feedbackData = {
        reason: selectedReason.value,
        reasonLabel: selectedReason.nextElementSibling.textContent,
        additionalFeedback: textarea.value.trim(),
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent
    };

    console.log('📤 Submitting feedback:', feedbackData);

    // Add loading state to button
    submitBtn.textContent = 'Submitting...';
    submitBtn.disabled = true;

    try {
        // Store feedback locally if chrome storage is available
        if (typeof chrome !== 'undefined' && chrome.storage) {
            chrome.storage.local.get({ feedbackHistory: [] }, (data) => {
                const history = data.feedbackHistory || [];
                history.push(feedbackData);
                chrome.storage.local.set({ feedbackHistory: history });
            });
        }

        // TODO: Send to your backend API
        // await fetch('https://your-api.com/api/feedback', {
        //   method: 'POST',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify(feedbackData)
        // });

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 800));

        console.log('✅ Feedback submitted successfully');

        // Fade out form and show thank you message
        formContainer.style.opacity = '0';
        formContainer.style.transform = 'translateY(-20px)';

        setTimeout(() => {
            formContainer.style.display = 'none';
            thankYouContainer.classList.remove('hidden');
            thankYouContainer.style.opacity = '0';
            thankYouContainer.style.transform = 'translateY(20px)';

            // Trigger animation
            requestAnimationFrame(() => {
                thankYouContainer.style.transition = 'all 0.6s ease-out';
                thankYouContainer.style.opacity = '1';
                thankYouContainer.style.transform = 'translateY(0)';
            });
        }, 300);

    } catch (error) {
        console.error('❌ Error submitting feedback:', error);
        // Still show thank you message even if submission fails
        formContainer.style.display = 'none';
        thankYouContainer.classList.remove('hidden');
    }
});

// Handle skip button
skipBtn.addEventListener('click', () => {
    console.log('⏭️ User skipped feedback');

    // Add click animation
    skipBtn.style.transform = 'scale(0.95)';
    setTimeout(() => {
        if (typeof window !== 'undefined' && window.close) {
            window.close();
        } else {
            window.location.href = 'https://braindock.com';
        }
    }, 150);
});

// Add intersection observer for scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe animated elements
document.querySelectorAll('.animate-fade-up').forEach(el => {
    observer.observe(el);
});

// Add smooth transitions to form container
formContainer.style.transition = 'all 0.3s ease-out';

// Add smooth scroll behavior
document.documentElement.style.scrollBehavior = 'smooth';

// Add hover effects to reason options
reasonOptions.forEach(option => {
    option.addEventListener('mouseenter', function () {
        if (!this.querySelector('input[type="radio"]').checked) {
            this.style.transform = 'translateX(4px)';
        }
    });

    option.addEventListener('mouseleave', function () {
        if (!this.querySelector('input[type="radio"]').checked) {
            this.style.transform = 'translateX(0)';
        }
    });
});

console.log('✨ Feedback page ready');
