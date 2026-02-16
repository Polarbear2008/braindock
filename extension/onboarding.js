// Onboarding page logic with enhanced animations
console.log('🎉 Onboarding page loaded');

const checkbox = document.getElementById('pinned-checkbox');
const getStartedBtn = document.getElementById('get-started-btn');
const successMessage = document.getElementById('success-message');

// Enable the "Get Started" button when checkbox is checked
checkbox.addEventListener('change', (e) => {
    if (e.target.checked) {
        getStartedBtn.disabled = false;
        successMessage.classList.remove('hidden');

        // Add celebration animation
        successMessage.style.animation = 'scale-in 0.5s ease-out forwards';

        // Store that user has completed onboarding
        if (typeof chrome !== 'undefined' && chrome.storage) {
            chrome.storage.local.set({ onboardingCompleted: true });
        }

        console.log('✅ User confirmed pinning extension');
    } else {
        getStartedBtn.disabled = true;
        successMessage.classList.add('hidden');
    }
});

// Handle "Get Started" button click
getStartedBtn.addEventListener('click', () => {
    if (!checkbox.checked) return;

    console.log('🚀 User clicked Get Started');

    // Add click animation
    getStartedBtn.style.transform = 'scale(0.95)';
    setTimeout(() => {
        getStartedBtn.style.transform = '';
    }, 150);

    // Close this tab and open the extension dashboard
    if (typeof chrome !== 'undefined' && chrome.tabs) {
        chrome.tabs.getCurrent((tab) => {
            // Open the dashboard in a new tab
            chrome.tabs.create({ url: chrome.runtime.getURL('newtab.html') }, () => {
                // Close the onboarding tab
                if (tab && tab.id) {
                    chrome.tabs.remove(tab.id);
                }
            });
        });
    } else {
        // Fallback for testing outside extension context
        console.log('Would navigate to dashboard');
        alert('Onboarding complete! In the extension, this would open your dashboard.');
    }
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

// Observe all animated elements
document.querySelectorAll('.animate-fade-up').forEach(el => {
    observer.observe(el);
});

// Add hover effect to feature cards
document.querySelectorAll('.glass-panel').forEach(card => {
    card.addEventListener('mouseenter', function () {
        this.style.transform = 'translateY(-8px)';
    });

    card.addEventListener('mouseleave', function () {
        this.style.transform = 'translateY(0)';
    });
});

// Add smooth scroll behavior
document.documentElement.style.scrollBehavior = 'smooth';

// Confetti effect when checkbox is checked (optional enhancement)
function createConfetti() {
    const colors = ['#4F9CF9', '#00C4F4', '#FFD700', '#FF6B9D'];
    const confettiCount = 30;

    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.style.position = 'fixed';
        confetti.style.width = '10px';
        confetti.style.height = '10px';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.left = Math.random() * window.innerWidth + 'px';
        confetti.style.top = '-10px';
        confetti.style.opacity = '1';
        confetti.style.borderRadius = '50%';
        confetti.style.pointerEvents = 'none';
        confetti.style.zIndex = '9999';

        document.body.appendChild(confetti);

        const duration = Math.random() * 3 + 2;
        const xMovement = (Math.random() - 0.5) * 200;

        confetti.animate([
            { transform: 'translateY(0) translateX(0) rotate(0deg)', opacity: 1 },
            { transform: `translateY(${window.innerHeight}px) translateX(${xMovement}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }
        ], {
            duration: duration * 1000,
            easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
        }).onfinish = () => confetti.remove();
    }
}

// Trigger confetti when checkbox is checked
checkbox.addEventListener('change', (e) => {
    if (e.target.checked) {
        createConfetti();
    }
});

console.log('✨ Onboarding page ready');
