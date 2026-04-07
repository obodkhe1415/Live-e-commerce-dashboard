// E-Commerce Mock Data Configuration
const INITIAL_ENTITIES = [
    { id: 'store-na', type: 'region', name: 'North America', desc: 'Main storefront for US & Canada.', status: 'online', revenue: 12500, orders: 450 },
    { id: 'store-eu', type: 'region', name: 'Europe', desc: 'EU storefront including UK.', status: 'online', revenue: 8400, orders: 310 },
    { id: 'store-asia', type: 'region', name: 'Asia Pacific', desc: 'APAC emerging markets.', status: 'online', revenue: 5200, orders: 205 },
    { id: 'app-mobile', type: 'channel', name: 'Mobile App', desc: 'Native iOS and Android shopping.', status: 'online', revenue: 15600, orders: 620 },
    { id: 'pos-retail', type: 'channel', name: 'Retail POS', desc: 'Physical store transactions.', status: 'online', revenue: 9800, orders: 120 },
    { id: 'b2b-portal', type: 'channel', name: 'B2B Wholesale', desc: 'Bulk orders & enterprise clients.', status: 'degraded', revenue: 24000, orders: 45 }
];

const REFRESH_INTERVAL_MS = 120000; // 2 minutes
let entities = [...INITIAL_ENTITIES];
let progressTimer = null;

// DOM Elements
const grid = document.getElementById('dashboard-grid');
const cardTemplate = document.getElementById('card-template');
const lastUpdatedEl = document.getElementById('last-updated-time');
const progressBar = document.getElementById('refresh-progress');
const toastContainer = document.getElementById('toast-container');

// Core Initialization
function init() {
    renderGrid();
    updateTimestamp();
    updateGlobalMetrics();
    addLogEntry('info', 'E-commerce operations initialized. Collecting sales data...');
    addLogEntry('info', 'Payment gateways connected to real-time streams.');
    startPolling();
}

// View Switching Logic
function switchView(viewId, element) {
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    element.classList.add('active');

    document.querySelectorAll('.view-section').forEach(el => {
        el.classList.remove('active');
        el.style.display = 'none';
    });

    const target = document.getElementById(viewId + '-view');
    if (target) {
        target.classList.add('active');
        target.style.display = 'block';
    }
}

// Log System
function addLogEntry(level, message) {
    const logFeed = document.getElementById('log-feed');
    if (!logFeed) return;
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.innerHTML = `<span class="log-time">[${time}]</span><span class="log-level ${level}">[${level.toUpperCase()}]</span> <span>${message}</span>`;
    logFeed.prepend(entry);

    if (logFeed.children.length > 100) {
        logFeed.removeChild(logFeed.lastChild);
    }
}

// Render the grid based on state
function renderGrid() {
    grid.innerHTML = '';
    entities.forEach(entity => {
        const clone = document.importNode(cardTemplate.content, true);
        const card = clone.querySelector('.status-card');

        card.setAttribute('data-status', entity.status);

        // Populate static data
        clone.querySelector('.card-title').textContent = entity.name;
        const badge = clone.querySelector('.badge');
        badge.textContent = entity.type;
        badge.classList.add(`type-${entity.type}`);
        clone.querySelector('.card-desc').textContent = entity.desc;

        // Populate volatile metrics (Revenue & Orders)
        clone.querySelector('.latency-value').textContent = `$${entity.revenue.toLocaleString()}`;
        clone.querySelector('.sr-value').textContent = entity.orders.toLocaleString();

        // Event Listeners
        clone.querySelector('.action-btn').addEventListener('click', () => {
            showToast(`${entity.name} ad budget boosted by 15%.`, 'info');
            addLogEntry('info', `Marketing boost applied to ${entity.name}.`);
        });

        grid.appendChild(clone);
    });
}

// Polling Mechanism
function startPolling() {
    let startTime = Date.now();

    function animateProgress() {
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, REFRESH_INTERVAL_MS - elapsed);
        const percent = (remaining / REFRESH_INTERVAL_MS) * 100;

        progressBar.style.width = `${percent}%`;

        if (remaining <= 0) {
            startTime = Date.now();
            fetchMockData();
        }

        progressTimer = requestAnimationFrame(animateProgress);
    }

    progressTimer = requestAnimationFrame(animateProgress);
}

// Mock Data Generator for Commerce
function fetchMockData() {
    let stateChanged = false;

    entities = entities.map(entity => {
        const rand = Math.random();
        let newStatus = entity.status;

        // Accumulate revenue and orders
        let revIncrease = Math.floor(Math.random() * 800) + 100;
        let ordersIncrease = Math.floor(Math.random() * 15) + 1;

        if (entity.status === 'offline') {
            revIncrease = 0;
            ordersIncrease = 0;
        }

        // Status fluctuations
        if (rand < 0.02) {
            newStatus = 'offline';
            if (entity.status !== 'offline') {
                showToast(`CRITICAL: Checkout failed in ${entity.name}!`, 'error');
                addLogEntry('error', `Payment Gateway disconnected for ${entity.name}. 0 active checkouts.`);
                stateChanged = true;
            }
        } else if (rand < 0.12) {
            newStatus = 'degraded';
            if (entity.status === 'online') {
                showToast(`WARNING: ${entity.name} experiencing high cart abandonment.`, 'warning');
                addLogEntry('warning', `${entity.name} processing times are elevated.`);
                stateChanged = true;
            }
        } else {
            newStatus = 'online';
            if (entity.status !== 'online') {
                showToast(`RECOVERY: ${entity.name} checkout is fully operational.`, 'info');
                addLogEntry('info', `${entity.name} payment gateway re-established.`);
                stateChanged = true;
            }
        }

        if (newStatus !== 'offline' && Math.random() > 0.5) {
            addLogEntry('info', `New order placed via ${entity.name} for $${revIncrease}.`);
        }

        return {
            ...entity,
            status: newStatus,
            revenue: entity.revenue + revIncrease,
            orders: entity.orders + ordersIncrease
        };
    });

    renderGrid();
    updateTimestamp();
    updateGlobalMetrics();

    if (!stateChanged) {
        addLogEntry('info', 'Transaction batch processed successfully.');
    }
}

function updateGlobalMetrics() {
    const revEl = document.getElementById('global-revenue');
    const ordersEl = document.getElementById('global-orders');
    const convEl = document.getElementById('global-conversion-rate');
    const activeEl = document.getElementById('global-active-count');

    if (revEl && ordersEl) {
        let totalRev = 0;
        let totalOrders = 0;

        entities.forEach(e => {
            totalRev += e.revenue;
            totalOrders += e.orders;
        });

        revEl.textContent = `$${totalRev.toLocaleString()}`;
        ordersEl.textContent = totalOrders.toLocaleString();

        // Estimate active shoppers (randomly fluctuates based on orders)
        const baseShoppers = totalOrders * 2 + Math.floor(Math.random() * 50);
        activeEl.textContent = baseShoppers.toLocaleString();

        // Estimate Conversion
        const conv = 2.0 + Math.random() * 1.5;
        convEl.textContent = `${conv.toFixed(2)}%`;
    }
}

function updateTimestamp() {
    const now = new Date();
    lastUpdatedEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

// Toast Notification System
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span>${message}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="cursor:pointer;" onclick="this.parentElement.remove()">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('show');
    }, 10);

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 5000);
}

// Start application
document.addEventListener('DOMContentLoaded', init);
