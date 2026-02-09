const app = {
    // --- DATABASE (Simulated) ---
    data: {
        planners: [
            { id: 1, type: 'Wedding', name: 'Royal Vows Planner', price: 2500, review: 4.8, img: 'https://picsum.photos/seed/wed1/400/300' },
            { id: 2, type: 'Birthday', name: 'Kids Party Pro', price: 500, review: 4.5, img: 'https://picsum.photos/seed/bday1/400/300' },
            { id: 3, type: 'Corporate', name: 'BizMeet Solutions', price: 1500, review: 4.2, img: 'https://picsum.photos/seed/corp1/400/300' },
            { id: 4, type: 'Wedding', name: 'Garden Bliss Weddings', price: 1800, review: 4.7, img: 'https://picsum.photos/seed/wed2/400/300' }
        ],
        bookings: []
    },

    // --- INITIALIZATION ---
    init: function() {
        // Load from LocalStorage
        const storedPlanners = localStorage.getItem('planners');
        const storedBookings = localStorage.getItem('bookings');
        if (storedPlanners) this.data.planners = JSON.parse(storedPlanners);
        if (storedBookings) this.data.bookings = JSON.parse(storedBookings);

        // 1. 5 Second Welcome Timer
        setTimeout(() => {
            document.getElementById('welcome-page').classList.add('hidden');
            document.getElementById('main-nav').classList.remove('hidden');
            document.getElementById('customer-view').classList.remove('hidden');
            this.renderPlanners();
        }, 5000);
    },

    // --- NAVIGATION ---
    showPage: function(pageId) {
        // Hide all main sections
        document.getElementById('customer-view').classList.add('hidden');
        document.getElementById('admin-view').classList.add('hidden');
        document.getElementById('customer-home').classList.add('hidden');
        document.getElementById('contact').classList.add('hidden');
        document.getElementById('booking-page').classList.add('hidden');
        document.getElementById('admin-login').classList.add('hidden');
        document.getElementById('admin-dashboard').classList.add('hidden');

        // Logic to show correct section
        if (pageId === 'customer-home' || pageId === 'contact') {
            document.getElementById('customer-view').classList.remove('hidden');
            document.getElementById(pageId).classList.remove('hidden');
        } else if (pageId === 'booking-page') {
            document.getElementById('customer-view').classList.remove('hidden');
            document.getElementById('booking-page').classList.remove('hidden');
        } else if (pageId === 'admin-login') {
            document.getElementById('admin-view').classList.remove('hidden');
            document.getElementById('admin-login').classList.remove('hidden');
        } else if (pageId === 'admin-dashboard') {
            document.getElementById('admin-view').classList.remove('hidden');
            document.getElementById('admin-dashboard').classList.remove('hidden');
            this.renderDashboard();
        }
    },

    // --- RENDER PLANNERS ---
    renderPlanners: function(filterType = 'all') {
        const container = document.getElementById('planner-list');
        container.innerHTML = '';
        
        const filtered = filterType === 'all' 
            ? this.data.planners 
            : this.data.planners.filter(p => p.type === filterType);

        filtered.forEach(p => {
            const card = document.createElement('div');
            card.className = 'planner-card';
            card.innerHTML = `
                <img src="${p.img}" class="card-img" onclick="app.openModal('${p.img}')">
                <div class="card-body">
                    <div class="card-header">
                        <span style="font-weight:bold; font-size:1.1rem;">${p.name}</span>
                        <span class="review-stars">★ ${p.review}</span>
                    </div>
                    <p style="color:#666;">${p.type} Specialist</p>
                    <p class="price-tag">$${p.price}</p>
                    <button class="btn view-all-btn" onclick="app.openModal('${p.img}')">View All Photos</button>
                    <button class="btn btn-gold" style="width:100%; margin-top:10px;" onclick="app.goToBooking(${p.id})">Book Now</button>
                </div>
            `;
            container.appendChild(card);
        });
    },

    filterEvents: function(type) {
        // Update button active state
        document.querySelectorAll('.category-btn').forEach(btn => btn.classList.remove('active'));
        event.target.classList.add('active');
        this.renderPlanners(type);
    },

    // --- MODAL LOGIC ---
    openModal: function(imgSrc) {
        document.getElementById('modal-img').src = imgSrc;
        document.getElementById('gallery-modal').style.display = 'flex';
    },
    closeModal: function() {
        document.getElementById('gallery-modal').style.display = 'none';
    },

    // --- BOOKING LOGIC ---
    goToBooking: function(id) {
        const planner = this.data.planners.find(p => p.id === id);
        document.getElementById('booking-event-name').textContent = planner.name + " (" + planner.type + ")";
        document.getElementById('booking-event-id').value = id;
        this.showPage('booking-page');
    },

    submitBooking: function(e) {
        e.preventDefault();
        const plannerId = document.getElementById('booking-event-id').value;
        const planner = this.data.planners.find(p => p.id == plannerId);
        
        const booking = {
            id: Date.now(),
            plannerId: plannerId,
            eventName: planner.name,
            eventType: planner.type,
            name: document.getElementById('cust-name').value,
            address: document.getElementById('cust-address').value,
            phone: document.getElementById('cust-phone').value,
            email: document.getElementById('cust-email').value,
            date: document.getElementById('cust-date').value,
            status: 'Pending'
        };

        // 1. Save to Local Database
        this.data.bookings.push(booking);
        localStorage.setItem('bookings', JSON.stringify(this.data.bookings));

        // 2. Construct Email Body
        const subject = `New Booking: ${booking.eventName}`;
        const body = `New Event Booking!%0D%0A%0D%0AEvent Type: ${booking.eventType}%0D%0APlanner: ${booking.eventName}%0D%0A%0D%0ACustomer Name: ${booking.name}%0D%0AAddress: ${booking.address}%0D%0APhone: ${booking.phone}%0D%0AEmail: ${booking.email}%0D%0AEvent Date: ${booking.date}`;

        // 3. SEND REAL EMAIL (Opens Mail Client)
        window.location.href = `mailto:mx.eswaraneshan@gmail.com?subject=${subject}&body=${body}`;

        alert("Booking Details Saved! Email draft opened. Please hit Send in your mail app.");
        this.showPage('customer-home');
    },

    // --- ADMIN LOGIC ---
    loginAdmin: function(e) {
        e.preventDefault();
        const pass = document.getElementById('admin-pass').value;
        if(pass === 'admin123') {
            this.showPage('admin-dashboard');
        } else {
            alert("Wrong Password!");
        }
    },
    logout: function() {
        document.getElementById('admin-pass').value = '';
        this.showPage('customer-home');
    },

    showAdminTab: function(tab) {
        if(tab === 'bookings') {
            document.getElementById('admin-bookings-list').classList.remove('hidden');
            document.getElementById('admin-manage-list').classList.add('hidden');
        } else {
            document.getElementById('admin-bookings-list').classList.add('hidden');
            document.getElementById('admin-manage-list').classList.remove('hidden');
            this.renderAdminPlanners();
        }
    },

    renderDashboard: function() {
        const bookings = this.data.bookings;
        
        // 1. Total Bookings
        document.getElementById('stat-total').innerText = bookings.length;

        // 2. Calculate Stats (Most/Less Booked)
        const counts = {};
        bookings.forEach(b => {
            counts[b.eventType] = (counts[b.eventType] || 0) + 1;
        });

        let most = 'None';
        let least = 'None';
        let maxVal = 0;
        let minVal = 999;

        for (const [type, count] of Object.entries(counts)) {
            if(count > maxVal) { maxVal = count; most = type; }
            if(count < minVal) { minVal = count; least = type; }
        }

        document.getElementById('stat-most').innerText = most;
        document.getElementById('bar-most').style.width = '100%'; // Visual representation

        document.getElementById('stat-least').innerText = least;
        document.getElementById('bar-least').style.width = '50%'; // Visual representation

        // 3. Render Bookings Table
        const tbody = document.querySelector('#bookings-table tbody');
        tbody.innerHTML = '';
        bookings.reverse().forEach(b => {
            tbody.innerHTML += `
                <tr>
                    <td>${b.date}</td>
                    <td>${b.name}</td>
                    <td>${b.eventName}</td>
                    <td>${b.phone}</td>
                    <td><span style="color:green; font-weight:bold;">${b.status}</span></td>
                </tr>
            `;
        });
    },

    renderAdminPlanners: function() {
        const tbody = document.querySelector('#planners-table tbody');
        tbody.innerHTML = '';
        this.data.planners.forEach(p => {
            tbody.innerHTML += `
                <tr>
                    <td>${p.type}</td>
                    <td>${p.name}</td>
                    <td>$${p.price}</td>
                    <td>
                        <button class="btn btn-danger" style="padding:5px 10px; font-size:0.8rem;" onclick="app.deletePlanner(${p.id})">Delete</button>
                    </td>
                </tr>
            `;
        });
    },

    addPlanner: function(e) {
        e.preventDefault();
        const newP = {
            id: Date.now(),
            name: document.getElementById('new-name').value,
            type: document.getElementById('new-type').value,
            price: document.getElementById('new-price').value,
            review: document.getElementById('new-review').value,
            img: document.getElementById('new-img').value || 'https://picsum.photos/seed/new/400/300'
        };
        this.data.planners.push(newP);
        localStorage.setItem('planners', JSON.stringify(this.data.planners));
        e.target.reset();
        this.renderAdminPlanners();
        alert('Planner Added!');
    },

    deletePlanner: function(id) {
        if(confirm('Delete this planner?')) {
            this.data.planners = this.data.planners.filter(p => p.id !== id);
            localStorage.setItem('planners', JSON.stringify(this.data.planners));
            this.renderAdminPlanners();
        }
    }
};

// Start App
window.onload = () => app.init();
