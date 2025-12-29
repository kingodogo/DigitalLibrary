import { quotes } from './quotes.js';

export class ComfortFeatures {
    init() {
        this.initQuotes();
        this.initBreathing();
        this.observeCards();
    }

    initQuotes() {
        const quoteElement = document.getElementById('quote');
        const quoteAuthor = document.querySelector('.quote-author');
        const newQuoteBtn = document.getElementById('newQuote');

        if (!quoteElement) return;

        this.displayRandomQuote();

        if (newQuoteBtn) {
            newQuoteBtn.addEventListener('click', () => {
                this.displayRandomQuote();
                quoteElement.style.opacity = '0';
                setTimeout(() => {
                    quoteElement.style.opacity = '1';
                }, 300);
            });
        }
    }

    displayRandomQuote() {
        const quoteElement = document.getElementById('quote');
        const quoteAuthor = document.querySelector('.quote-author');
        
        if (!quoteElement) return;
        
        const randomIndex = Math.floor(Math.random() * quotes.length);
        const quote = quotes[randomIndex];
        quoteElement.textContent = `"${quote.text}"`;
        if (quoteAuthor) {
            quoteAuthor.textContent = quote.author;
        }
    }

    initBreathing() {
        const breathingCircle = document.getElementById('breathingCircle');
        const breathingText = document.getElementById('breathingText');
        const startBreathingBtn = document.getElementById('startBreathing');

        if (!startBreathingBtn) return;

        let breathingActive = false;
        let breathingInterval = null;
        let breathingPhase = 0;

        const toggleBreathing = () => {
            if (!breathingActive) {
                breathingActive = true;
                breathingCircle.classList.add('active');
                startBreathingBtn.textContent = 'Stop Exercise';
                
                breathingPhase = 0;
                updateBreathingText();
                
                breathingInterval = setInterval(() => {
                    breathingPhase = (breathingPhase + 1) % 4;
                    updateBreathingText();
                }, 4000);
            } else {
                breathingActive = false;
                breathingCircle.classList.remove('active');
                startBreathingBtn.textContent = 'Start Breathing Exercise';
                
                if (breathingInterval) {
                    clearInterval(breathingInterval);
                    breathingInterval = null;
                }
                
                breathingText.textContent = 'Breathe In';
                breathingPhase = 0;
            }
        };

        const updateBreathingText = () => {
            const messages = ['Breathe In', 'Hold', 'Breathe Out', 'Pause'];
            breathingText.textContent = messages[breathingPhase];
            breathingText.style.opacity = '0';
            setTimeout(() => {
                breathingText.style.opacity = '1';
            }, 200);
        };

        startBreathingBtn.addEventListener('click', toggleBreathing);
    }

    observeCards() {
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

        const cards = document.querySelectorAll('.comfort-card');
        cards.forEach(card => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(card);
        });
    }
}

