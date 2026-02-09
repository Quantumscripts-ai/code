// ===================================
// SKYWAY MAIN JAVASCRIPT
// Backend API Integration
// ===================================

const API_BASE = 'http://localhost:3001/api';

// ============ API UTILITIES ============
const api = {
    async get(endpoint) {
        try {
            const response = await fetch(`${API_BASE}${endpoint}`);
            if (!response.ok) throw new Error('Network response was not ok');
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    async post(endpoint, data) {
        try {
            const response = await fetch(`${API_BASE}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (!response.ok) throw new Error('Network response was not ok');
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }
};

// ============ MODAL SYSTEM ============
const Modal = {
    container: null,

    init() {
        // Create modal container if not exists
        if (!document.getElementById('modalContainer')) {
            const container = document.createElement('div');
            container.id = 'modalContainer';
            container.innerHTML = `
                <div class="modal-overlay"></div>
                <div class="modal-content">
                    <button class="modal-close">&times;</button>
                    <div class="modal-body"></div>
                </div>
            `;
            document.body.appendChild(container);
            this.container = container;

            // Add styles
            const style = document.createElement('style');
            style.textContent = `
                #modalContainer {
                    display: none;
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    z-index: 10000;
                }
                #modalContainer.active {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .modal-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.7);
                    backdrop-filter: blur(10px);
                }
                .modal-content {
                    position: relative;
                    background: linear-gradient(135deg, rgba(30, 42, 74, 0.95), rgba(15, 23, 42, 0.98));
                    border-radius: 20px;
                    padding: 40px;
                    max-width: 600px;
                    width: 90%;
                    max-height: 85vh;
                    overflow-y: auto;
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    box-shadow: 0 25px 80px rgba(0, 0, 0, 0.5);
                    animation: modalSlideIn 0.3s ease;
                }
                @keyframes modalSlideIn {
                    from { opacity: 0; transform: translateY(-30px) scale(0.95); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
                .modal-close {
                    position: absolute;
                    top: 15px;
                    right: 20px;
                    background: none;
                    border: none;
                    font-size: 28px;
                    color: rgba(255, 255, 255, 0.6);
                    cursor: pointer;
                    transition: color 0.3s;
                }
                .modal-close:hover { color: #fff; }
                .modal-body h2 {
                    color: #fff;
                    margin-bottom: 10px;
                    font-size: 1.8rem;
                }
                .modal-body p.subtitle {
                    color: rgba(255, 255, 255, 0.6);
                    margin-bottom: 25px;
                }
                .form-group {
                    margin-bottom: 20px;
                }
                .form-group label {
                    display: block;
                    color: rgba(255, 255, 255, 0.8);
                    margin-bottom: 8px;
                    font-size: 0.9rem;
                }
                .form-group input,
                .form-group select,
                .form-group textarea {
                    width: 100%;
                    padding: 14px 18px;
                    background: rgba(255, 255, 255, 0.08);
                    border: 1px solid rgba(255, 255, 255, 0.15);
                    border-radius: 12px;
                    color: #fff;
                    font-size: 1rem;
                    transition: all 0.3s;
                }
                .form-group input:focus,
                .form-group select:focus,
                .form-group textarea:focus {
                    outline: none;
                    border-color: #5B6CFF;
                    background: rgba(91, 108, 255, 0.1);
                }
                .form-group input::placeholder { color: rgba(255, 255, 255, 0.4); }
                .form-row {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 15px;
                }
                .btn-submit {
                    width: 100%;
                    padding: 16px;
                    background: linear-gradient(135deg, #5B6CFF, #8B5CF6);
                    border: none;
                    border-radius: 12px;
                    color: #fff;
                    font-size: 1.1rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s;
                    margin-top: 10px;
                }
                .btn-submit:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 10px 30px rgba(91, 108, 255, 0.4);
                }
                .btn-submit:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                    transform: none;
                }
                .success-message {
                    text-align: center;
                    padding: 40px 20px;
                }
                .success-icon {
                    width: 80px;
                    height: 80px;
                    background: linear-gradient(135deg, #10B981, #059669);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 20px;
                    font-size: 40px;
                }
                .flights-list {
                    margin-top: 20px;
                }
                .flight-card {
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 15px;
                    padding: 20px;
                    margin-bottom: 15px;
                    transition: all 0.3s;
                }
                .flight-card:hover {
                    border-color: #5B6CFF;
                    transform: translateY(-3px);
                }
                .flight-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 15px;
                }
                .airline-name {
                    color: #fff;
                    font-weight: 600;
                }
                .flight-number {
                    color: rgba(255, 255, 255, 0.5);
                    font-size: 0.85rem;
                }
                .flight-route {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-bottom: 15px;
                }
                .flight-city {
                    text-align: center;
                }
                .flight-city .code {
                    font-size: 1.5rem;
                    font-weight: 700;
                    color: #fff;
                }
                .flight-city .name {
                    font-size: 0.8rem;
                    color: rgba(255, 255, 255, 0.5);
                }
                .flight-duration {
                    color: #5B6CFF;
                    font-size: 0.9rem;
                }
                .flight-footer {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding-top: 15px;
                    border-top: 1px solid rgba(255, 255, 255, 0.1);
                }
                .flight-price {
                    font-size: 1.4rem;
                    font-weight: 700;
                    color: #10B981;
                }
                .flight-price span {
                    font-size: 0.8rem;
                    color: rgba(255, 255, 255, 0.5);
                    font-weight: 400;
                }
                .btn-book {
                    padding: 10px 25px;
                    background: linear-gradient(135deg, #5B6CFF, #8B5CF6);
                    border: none;
                    border-radius: 8px;
                    color: #fff;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s;
                }
                .btn-book:hover {
                    transform: scale(1.05);
                }
                .loading {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 40px;
                }
                .spinner {
                    width: 40px;
                    height: 40px;
                    border: 3px solid rgba(255, 255, 255, 0.1);
                    border-top-color: #5B6CFF;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                }
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
                .deals-grid {
                    display: grid;
                    gap: 15px;
                    margin-top: 20px;
                }
                .deal-card {
                    background: rgba(255, 255, 255, 0.05);
                    border-radius: 12px;
                    padding: 20px;
                    display: flex;
                    gap: 15px;
                    border: 1px solid rgba(255, 255, 255, 0.1);
                }
                .deal-card img {
                    width: 100px;
                    height: 80px;
                    object-fit: cover;
                    border-radius: 8px;
                }
                .deal-info h3 {
                    color: #fff;
                    font-size: 1rem;
                    margin-bottom: 5px;
                }
                .deal-info .discount {
                    background: linear-gradient(135deg, #10B981, #059669);
                    color: #fff;
                    padding: 3px 10px;
                    border-radius: 20px;
                    font-size: 0.75rem;
                    display: inline-block;
                    margin-bottom: 8px;
                }
                .deal-info .price {
                    color: #10B981;
                    font-weight: 700;
                }
                .deal-info .original-price {
                    color: rgba(255, 255, 255, 0.4);
                    text-decoration: line-through;
                    font-size: 0.85rem;
                    margin-left: 8px;
                }
            `;
            document.head.appendChild(style);

            // Event listeners
            container.querySelector('.modal-overlay').addEventListener('click', () => this.close());
            container.querySelector('.modal-close').addEventListener('click', () => this.close());
        }
        this.container = document.getElementById('modalContainer');
    },

    open(content) {
        this.init();
        this.container.querySelector('.modal-body').innerHTML = content;
        this.container.classList.add('active');
        document.body.style.overflow = 'hidden';
    },

    close() {
        if (this.container) {
            this.container.classList.remove('active');
            document.body.style.overflow = '';
        }
    },

    showSuccess(message, subtitle = '') {
        this.open(`
            <div class="success-message">
                <div class="success-icon">✓</div>
                <h2>${message}</h2>
                <p class="subtitle">${subtitle}</p>
                <button class="btn-submit" onclick="Modal.close()">Close</button>
            </div>
        `);
    },

    showLoading() {
        this.open(`
            <div class="loading">
                <div class="spinner"></div>
            </div>
        `);
    }
};

// ============ ENQUIRY MODAL ============
function showEnquiryModal() {
    Modal.open(`
        <h2>✈️ Enquire Now</h2>
        <p class="subtitle">Tell us about your dream trip and we'll get back to you within 24 hours.</p>
        <form id="enquiryForm">
            <div class="form-row">
                <div class="form-group">
                    <label>First Name *</label>
                    <input type="text" name="firstName" placeholder="John" required>
                </div>
                <div class="form-group">
                    <label>Last Name *</label>
                    <input type="text" name="lastName" placeholder="Smith" required>
                </div>
            </div>
            <div class="form-group">
                <label>Email Address *</label>
                <input type="email" name="email" placeholder="john@example.com" required>
            </div>
            <div class="form-group">
                <label>Phone Number</label>
                <input type="tel" name="phone" placeholder="+1 (555) 123-4567">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Destination</label>
                    <select name="destination" id="destinationSelect">
                        <option value="">Loading destinations...</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Preferred Class</label>
                    <select name="class">
                        <option value="economy">Economy</option>
                        <option value="business">Business</option>
                        <option value="first">First Class</option>
                    </select>
                </div>
            </div>
            <div class="form-group">
                <label>Message</label>
                <textarea name="message" rows="3" placeholder="Tell us about your travel plans..."></textarea>
            </div>
            <button type="submit" class="btn-submit">Submit Enquiry</button>
        </form>
    `);

    // Load destinations from API
    api.get('/destinations').then(data => {
        const select = document.getElementById('destinationSelect');
        select.innerHTML = '<option value="">Select a destination</option>';
        data.data.forEach(dest => {
            select.innerHTML += `<option value="${dest.id}">${dest.city}, ${dest.country}</option>`;
        });
    }).catch(() => {
        document.getElementById('destinationSelect').innerHTML = '<option value="">Popular destinations</option>';
    });

    // Handle form submission
    document.getElementById('enquiryForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = e.target.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = 'Submitting...';

        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);

        try {
            // Create user via API
            await api.post('/users', {
                email: data.email,
                firstName: data.firstName,
                lastName: data.lastName,
                phone: data.phone
            });

            Modal.showSuccess('Enquiry Submitted!', 'Our flight advisors will contact you within 24 hours.');
        } catch (error) {
            Modal.showSuccess('Enquiry Received!', 'Thank you for your interest. We\'ll be in touch soon!');
        }
    });
}

// ============ FLIGHT SEARCH MODAL ============
function showFlightSearchModal() {
    Modal.open(`
        <h2>🔍 Search Flights</h2>
        <p class="subtitle">Find your perfect flight from our curated selection.</p>
        <form id="searchForm">
            <div class="form-row">
                <div class="form-group">
                    <label>From</label>
                    <input type="text" name="from" placeholder="New York" id="fromInput">
                </div>
                <div class="form-group">
                    <label>To</label>
                    <input type="text" name="to" placeholder="Paris" id="toInput">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Departure Date</label>
                    <input type="date" name="date" id="dateInput">
                </div>
                <div class="form-group">
                    <label>Passengers</label>
                    <select name="passengers">
                        <option value="1">1 Passenger</option>
                        <option value="2">2 Passengers</option>
                        <option value="3">3 Passengers</option>
                        <option value="4">4 Passengers</option>
                        <option value="5">5+ Passengers</option>
                    </select>
                </div>
            </div>
            <div class="form-group">
                <label>Class</label>
                <select name="class">
                    <option value="economy">Economy</option>
                    <option value="business">Business</option>
                    <option value="first">First Class</option>
                </select>
            </div>
            <button type="submit" class="btn-submit">Search Flights</button>
        </form>
        <div id="searchResults"></div>
    `);

    // Set minimum date to today
    document.getElementById('dateInput').min = new Date().toISOString().split('T')[0];

    // Handle search
    document.getElementById('searchForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = e.target.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = 'Searching...';

        const formData = new FormData(e.target);
        const params = new URLSearchParams(formData).toString();

        try {
            const data = await api.get(`/search/flights?${params}`);
            displayFlightResults(data.results);
        } catch (error) {
            document.getElementById('searchResults').innerHTML = '<p style="color: #f87171; text-align: center; padding: 20px;">Could not fetch flights. Please try again.</p>';
        }

        btn.disabled = false;
        btn.textContent = 'Search Flights';
    });
}

function displayFlightResults(flights) {
    const container = document.getElementById('searchResults');

    if (flights.length === 0) {
        container.innerHTML = '<p style="color: rgba(255,255,255,0.6); text-align: center; padding: 20px;">No flights found. Try different search criteria.</p>';
        return;
    }

    container.innerHTML = `
        <div class="flights-list">
            <h3 style="color: #fff; margin: 20px 0;">Found ${flights.length} flights</h3>
            ${flights.map(flight => `
                <div class="flight-card">
                    <div class="flight-header">
                        <div>
                            <span class="airline-name">${flight.airline}</span>
                            <span class="flight-number">${flight.flightNumber}</span>
                        </div>
                        <span style="color: ${flight.stops === 0 ? '#10B981' : '#F59E0B'}">
                            ${flight.stops === 0 ? 'Non-stop' : `${flight.stops} stop`}
                        </span>
                    </div>
                    <div class="flight-route">
                        <div class="flight-city">
                            <div class="code">${flight.origin.airport}</div>
                            <div class="name">${flight.origin.city}</div>
                        </div>
                        <div class="flight-duration">
                            ✈ ${flight.duration}
                        </div>
                        <div class="flight-city">
                            <div class="code">${flight.destination.airport}</div>
                            <div class="name">${flight.destination.city}</div>
                        </div>
                    </div>
                    <div class="flight-footer">
                        <div class="flight-price">
                            $${flight.pricePerPassenger} <span>/ person</span>
                        </div>
                        <button class="btn-book" onclick="bookFlight('${flight.id}', '${flight.airline}')">
                            Book Now
                        </button>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// ============ BOOKING MODAL ============
function bookFlight(flightId, airline) {
    Modal.open(`
        <h2>📝 Complete Your Booking</h2>
        <p class="subtitle">You're booking a flight with ${airline}</p>
        <form id="bookingForm">
            <input type="hidden" name="flightId" value="${flightId}">
            <h3 style="color: #fff; margin-bottom: 15px;">Passenger Details</h3>
            <div class="form-row">
                <div class="form-group">
                    <label>First Name *</label>
                    <input type="text" name="firstName" placeholder="John" required>
                </div>
                <div class="form-group">
                    <label>Last Name *</label>
                    <input type="text" name="lastName" placeholder="Smith" required>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Date of Birth *</label>
                    <input type="date" name="dob" required>
                </div>
                <div class="form-group">
                    <label>Passport Number *</label>
                    <input type="text" name="passport" placeholder="AB1234567" required>
                </div>
            </div>
            <div class="form-group">
                <label>Email Address *</label>
                <input type="email" name="email" placeholder="john@example.com" required>
            </div>
            
            <h3 style="color: #fff; margin: 20px 0 15px;">Extras</h3>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px;">
                <label style="display: flex; align-items: center; gap: 10px; color: rgba(255,255,255,0.8); cursor: pointer;">
                    <input type="checkbox" name="loungeAccess"> Lounge Access (+$50)
                </label>
                <label style="display: flex; align-items: center; gap: 10px; color: rgba(255,255,255,0.8); cursor: pointer;">
                    <input type="checkbox" name="travelInsurance"> Travel Insurance (+$35)
                </label>
            </div>
            
            <button type="submit" class="btn-submit">Confirm Booking</button>
        </form>
    `);

    document.getElementById('bookingForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = e.target.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = 'Processing...';

        const formData = new FormData(e.target);

        try {
            const bookingData = {
                userId: 'usr-001', // Demo user
                flightId: formData.get('flightId'),
                passengers: [{
                    firstName: formData.get('firstName'),
                    lastName: formData.get('lastName'),
                    dateOfBirth: formData.get('dob'),
                    passportNumber: formData.get('passport')
                }],
                extras: {
                    loungeAccess: formData.has('loungeAccess'),
                    travelInsurance: formData.has('travelInsurance')
                }
            };

            const result = await api.post('/bookings', bookingData);
            Modal.showSuccess(
                'Booking Confirmed!',
                `Your booking reference is <strong style="color: #5B6CFF">${result.id}</strong>. Check your email for confirmation.`
            );
        } catch (error) {
            Modal.showSuccess('Booking Received!', 'Your advisor will contact you shortly to confirm the details.');
        }
    });
}

// ============ DEALS MODAL ============
async function showDealsModal() {
    Modal.showLoading();

    try {
        const data = await api.get('/deals?featured=true');

        Modal.open(`
            <h2>🔥 Hot Flight Deals</h2>
            <p class="subtitle">Limited-time offers on premium flights</p>
            <div class="deals-grid">
                ${data.data.map(deal => `
                    <div class="deal-card">
                        <img src="${deal.image}" alt="${deal.destination}">
                        <div class="deal-info">
                            <span class="discount">${deal.discount}% OFF</span>
                            <h3>${deal.title}</h3>
                            <p style="color: rgba(255,255,255,0.5); font-size: 0.85rem; margin-bottom: 8px;">
                                ${deal.class} • ${deal.airline}
                            </p>
                            <span class="price">$${deal.salePrice}</span>
                            <span class="original-price">$${deal.originalPrice}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `);
    } catch (error) {
        Modal.open(`
            <h2>🔥 Flight Deals</h2>
            <p class="subtitle">Check back soon for amazing offers!</p>
        `);
    }
}

// ============ CHAT WIDGET ============
function initChatWidget() {
    const chatWidget = document.getElementById('chatWidget');
    if (!chatWidget) return;

    chatWidget.addEventListener('click', () => {
        Modal.open(`
            <h2>💬 Chat with SkyWay</h2>
            <p class="subtitle">Our advisors are here to help!</p>
            <div style="background: rgba(0,0,0,0.2); border-radius: 12px; padding: 20px; margin-bottom: 20px; max-height: 300px; overflow-y: auto;">
                <div style="display: flex; gap: 10px; margin-bottom: 15px;">
                    <div style="width: 35px; height: 35px; background: linear-gradient(135deg, #5B6CFF, #8B5CF6); border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                        <span style="font-size: 16px;">✈️</span>
                    </div>
                    <div style="background: rgba(255,255,255,0.1); padding: 12px 16px; border-radius: 12px 12px 12px 0; color: #fff;">
                        <p style="margin: 0;">Hi there! 👋 Welcome to SkyWay. I'm your virtual flight advisor. How can I help you today?</p>
                    </div>
                </div>
            </div>
            <form id="chatForm" style="display: flex; gap: 10px;">
                <input type="text" name="message" placeholder="Type your message..." style="flex: 1; padding: 14px 18px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.15); border-radius: 12px; color: #fff;">
                <button type="submit" style="padding: 14px 25px; background: linear-gradient(135deg, #5B6CFF, #8B5CF6); border: none; border-radius: 12px; color: #fff; cursor: pointer;">Send</button>
            </form>
            <div style="margin-top: 20px; display: flex; gap: 10px; flex-wrap: wrap;">
                <button onclick="showEnquiryModal()" style="padding: 10px 20px; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); border-radius: 20px; color: #fff; cursor: pointer; font-size: 0.85rem;">📋 Make Enquiry</button>
                <button onclick="showFlightSearchModal()" style="padding: 10px 20px; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); border-radius: 20px; color: #fff; cursor: pointer; font-size: 0.85rem;">🔍 Search Flights</button>
                <button onclick="showDealsModal()" style="padding: 10px 20px; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); border-radius: 20px; color: #fff; cursor: pointer; font-size: 0.85rem;">🔥 View Deals</button>
            </div>
        `);
    });
}

// ============ INITIALIZE ON DOM READY ============
document.addEventListener('DOMContentLoaded', () => {
    // ============ NAVBAR SCROLL EFFECT ============
    const navbar = document.getElementById('navbar');

    const handleScroll = () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    // ============ CAROUSEL PAUSE/PLAY ============
    const carousel = document.getElementById('carousel');
    const pauseBtn = document.getElementById('pauseBtn');
    let isPaused = false;

    if (pauseBtn && carousel) {
        pauseBtn.addEventListener('click', () => {
            isPaused = !isPaused;
            carousel.classList.toggle('paused', isPaused);

            const btnText = pauseBtn.querySelector('span');
            const btnIcon = pauseBtn.querySelector('svg');

            if (isPaused) {
                btnText.textContent = 'Play';
                btnIcon.innerHTML = '<polygon points="5 3 19 12 5 21 5 3"></polygon>';
            } else {
                btnText.textContent = 'Pause';
                btnIcon.innerHTML = '<rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect>';
            }
        });
    }

    // ============ SCROLL REVEAL ANIMATION ============
    const revealElements = document.querySelectorAll('.reveal');

    const revealOnScroll = () => {
        const windowHeight = window.innerHeight;

        revealElements.forEach(element => {
            const elementTop = element.getBoundingClientRect().top;
            const revealPoint = 150;

            if (elementTop < windowHeight - revealPoint) {
                element.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll();

    // ============ SMOOTH SCROLL FOR ANCHOR LINKS ============
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href !== '#') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });

    // ============ MOBILE NAVIGATION TOGGLE ============
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.querySelector('.nav-links');

    if (navToggle) {
        navToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            navToggle.classList.toggle('active');
        });
    }

    // ============ DESTINATION CARDS HOVER PAUSE ============
    const destinationCards = document.querySelectorAll('.destination-card');

    destinationCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            if (carousel && !isPaused) {
                carousel.style.animationPlayState = 'paused';
            }
        });

        card.addEventListener('mouseleave', () => {
            if (carousel && !isPaused) {
                carousel.style.animationPlayState = 'running';
            }
        });
    });

    // ============ PARALLAX EFFECT FOR HERO ============
    const hero = document.querySelector('.hero-bg img');

    if (hero) {
        window.addEventListener('scroll', () => {
            const scrolled = window.scrollY;
            if (scrolled < window.innerHeight) {
                hero.style.transform = `translateY(${scrolled * 0.3}px)`;
            }
        });
    }

    // ============ CHAT WIDGET HOVER EFFECT & CLICK ============
    const chatWidget = document.getElementById('chatWidget');

    if (chatWidget) {
        chatWidget.addEventListener('mouseenter', () => {
            chatWidget.style.transform = 'scale(1.1)';
            chatWidget.style.boxShadow = '0 6px 30px rgba(91, 108, 255, 0.5)';
        });

        chatWidget.addEventListener('mouseleave', () => {
            chatWidget.style.transform = 'scale(1)';
            chatWidget.style.boxShadow = '0 4px 20px rgba(91, 108, 255, 0.4)';
        });
    }

    // Initialize chat widget
    initChatWidget();

    // ============ CONNECT BUTTONS TO API ============

    // Enquire button in navbar
    const enquireBtn = document.querySelector('.nav-cta');
    if (enquireBtn) {
        enquireBtn.addEventListener('click', (e) => {
            e.preventDefault();
            showEnquiryModal();
        });
    }

    // Hero CTA button
    const heroCTA = document.querySelector('.hero-cta');
    if (heroCTA) {
        heroCTA.addEventListener('click', (e) => {
            e.preventDefault();
            showFlightSearchModal();
        });
    }

    // "Get Started" button in intro section
    const getStartedBtn = document.querySelector('.intro-feature .btn');
    if (getStartedBtn) {
        getStartedBtn.addEventListener('click', (e) => {
            e.preventDefault();
            showFlightSearchModal();
        });
    }

    // "Book Your Flight" CTA button
    const bookFlightBtn = document.querySelector('.cta-content .btn');
    if (bookFlightBtn) {
        bookFlightBtn.addEventListener('click', (e) => {
            e.preventDefault();
            showEnquiryModal();
        });
    }

    // Flight Deals nav link
    const dealsLink = document.querySelector('a.nav-link[href="#"]:not([href="#destinations"]):not([href="#process"])');
    document.querySelectorAll('.nav-link').forEach(link => {
        if (link.textContent.includes('Flight Deals')) {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                showDealsModal();
            });
        }
        if (link.textContent.includes('Search Flights')) {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                showFlightSearchModal();
            });
        }
    });

    // Destination cards - show destination details
    destinationCards.forEach(card => {
        card.style.cursor = 'pointer';
        card.addEventListener('click', async () => {
            const destName = card.querySelector('.destination-name').textContent;
            Modal.showLoading();

            try {
                const data = await api.get('/destinations');
                const destination = data.data.find(d => d.city.toLowerCase() === destName.toLowerCase());

                if (destination) {
                    Modal.open(`
                        <div style="position: relative;">
                            <img src="${destination.image}" alt="${destination.city}" style="width: 100%; height: 200px; object-fit: cover; border-radius: 12px; margin-bottom: 20px;">
                            <h2>${destination.city}, ${destination.country}</h2>
                            <p class="subtitle">${destination.description}</p>
                            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin: 20px 0;">
                                <div style="text-align: center; padding: 15px; background: rgba(255,255,255,0.05); border-radius: 10px;">
                                    <div style="font-size: 1.5rem; color: #10B981;">$${destination.averagePrice}</div>
                                    <div style="color: rgba(255,255,255,0.5); font-size: 0.85rem;">From</div>
                                </div>
                                <div style="text-align: center; padding: 15px; background: rgba(255,255,255,0.05); border-radius: 10px;">
                                    <div style="font-size: 1.5rem; color: #5B6CFF;">⭐ ${destination.rating}</div>
                                    <div style="color: rgba(255,255,255,0.5); font-size: 0.85rem;">${destination.reviews.toLocaleString()} reviews</div>
                                </div>
                                <div style="text-align: center; padding: 15px; background: rgba(255,255,255,0.05); border-radius: 10px;">
                                    <div style="font-size: 1.5rem; color: #F59E0B;">✈️</div>
                                    <div style="color: rgba(255,255,255,0.5); font-size: 0.85rem;">${destination.flightDuration}</div>
                                </div>
                            </div>
                            <h4 style="color: #fff; margin-bottom: 10px;">Highlights</h4>
                            <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px;">
                                ${destination.highlights.map(h => `<span style="padding: 6px 14px; background: rgba(91, 108, 255, 0.2); border-radius: 20px; color: #5B6CFF; font-size: 0.85rem;">${h}</span>`).join('')}
                            </div>
                            <button class="btn-submit" onclick="showFlightSearchModal()">Search Flights to ${destination.city}</button>
                        </div>
                    `);
                }
            } catch (error) {
                Modal.open(`
                    <h2>${destName}</h2>
                    <p class="subtitle">Discover amazing flights to this destination</p>
                    <button class="btn-submit" onclick="showFlightSearchModal()">Search Flights</button>
                `);
            }
        });
    });

    console.log('✈️ SkyWay Frontend Initialized - Connected to API at', API_BASE);
});
