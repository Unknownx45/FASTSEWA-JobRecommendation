// Dashboard JavaScript

// DOM Elements
const menuToggle = document.getElementById('menuToggle');
const sidebar = document.querySelector('.sidebar');
const ordersTableBody = document.querySelector('#ordersTable tbody');

// Mobile menu toggle
menuToggle?.addEventListener('click', () => {
    sidebar.classList.toggle('active');
});

// Close sidebar when clicking outside on mobile
document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768 && 
        !sidebar.contains(e.target) && 
        !menuToggle.contains(e.target) && 
        sidebar.classList.contains('active')) {
        sidebar.classList.remove('active');
    }
});

// Sample data for the dashboard
const dashboardData = {
    stats: {
        totalUsers: 1234,
        revenue: 45678,
        orders: 892,
        conversion: 3.2
    },
    salesData: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
            label: 'Sales',
            data: [12000, 19000, 15000, 25000, 22000, 30000],
            borderColor: '#667eea',
            backgroundColor: 'rgba(102, 126, 234, 0.1)',
            tension: 0.4,
            fill: true
        }]
    },
    activityData: {
        labels: ['Desktop', 'Mobile', 'Tablet'],
        datasets: [{
            data: [65, 25, 10],
            backgroundColor: [
                '#667eea',
                '#f093fb',
                '#4facfe'
            ],
            borderWidth: 0
        }]
    },
    recentOrders: [
        {
            id: '#ORD-001',
            customer: 'John Smith',
            product: 'Wireless Headphones',
            amount: '$299.99',
            status: 'completed',
            date: '2024-01-28'
        },
        {
            id: '#ORD-002',
            customer: 'Sarah Johnson',
            product: 'Smartphone Case',
            amount: '$49.99',
            status: 'pending',
            date: '2024-01-28'
        },
        {
            id: '#ORD-003',
            customer: 'Mike Davis',
            product: 'Laptop Stand',
            amount: '$89.99',
            status: 'completed',
            date: '2024-01-27'
        },
        {
            id: '#ORD-004',
            customer: 'Emily Brown',
            product: 'Bluetooth Speaker',
            amount: '$159.99',
            status: 'cancelled',
            date: '2024-01-27'
        },
        {
            id: '#ORD-005',
            customer: 'David Wilson',
            product: 'Gaming Mouse',
            amount: '$79.99',
            status: 'completed',
            date: '2024-01-26'
        }
    ]
};

// Initialize Charts
function initializeCharts() {
    // Sales Chart
    const salesCtx = document.getElementById('salesChart');
    if (salesCtx) {
        new Chart(salesCtx, {
            type: 'line',
            data: dashboardData.salesData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        },
                        ticks: {
                            callback: function(value) {
                                return '$' + value.toLocaleString();
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                },
                elements: {
                    point: {
                        radius: 6,
                        hoverRadius: 8
                    }
                }
            }
        });
    }

    // Activity Chart (Doughnut)
    const activityCtx = document.getElementById('activityChart');
    if (activityCtx) {
        new Chart(activityCtx, {
            type: 'doughnut',
            data: dashboardData.activityData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    }
                },
                cutout: '70%'
            }
        });
    }
}

// Populate Orders Table
function populateOrdersTable() {
    if (!ordersTableBody) return;

    ordersTableBody.innerHTML = '';
    
    dashboardData.recentOrders.forEach(order => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${order.id}</td>
            <td>${order.customer}</td>
            <td>${order.product}</td>
            <td>${order.amount}</td>
            <td><span class="status ${order.status}">${order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span></td>
            <td>${formatDate(order.date)}</td>
        `;
        ordersTableBody.appendChild(row);
    });
}

// Format date helper
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// Animate counter numbers
function animateCounters() {
    const counters = document.querySelectorAll('.stat-content h3');
    
    counters.forEach(counter => {
        const target = parseInt(counter.textContent.replace(/[^0-9]/g, ''));
        const increment = target / 100;
        let current = 0;
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            
            // Format the number based on the original content
            const originalText = counter.textContent;
            if (originalText.includes('$')) {
                counter.textContent = '$' + Math.floor(current).toLocaleString();
            } else if (originalText.includes('%')) {
                counter.textContent = (current / 1000).toFixed(1) + '%';
            } else {
                counter.textContent = Math.floor(current).toLocaleString();
            }
        }, 20);
    });
}

// Simulate real-time data updates
function simulateRealTimeUpdates() {
    setInterval(() => {
        // Update stats with small random changes
        const statsElements = {
            totalUsers: document.getElementById('totalUsers'),
            revenue: document.getElementById('revenue'),
            orders: document.getElementById('orders'),
            conversion: document.getElementById('conversion')
        };

        // Simulate small changes in data
        if (Math.random() > 0.7) { // 30% chance of update
            const userChange = Math.floor(Math.random() * 10) - 5;
            const currentUsers = parseInt(statsElements.totalUsers.textContent.replace(/,/g, ''));
            const newUsers = Math.max(0, currentUsers + userChange);
            statsElements.totalUsers.textContent = newUsers.toLocaleString();
        }
    }, 5000); // Update every 5 seconds
}

// Search functionality
function initializeSearch() {
    const searchInput = document.querySelector('.search-box input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const tableRows = document.querySelectorAll('#ordersTable tbody tr');
            
            tableRows.forEach(row => {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(searchTerm) ? '' : 'none';
            });
        });
    }
}

// Sidebar menu active state
function initializeSidebarMenu() {
    const menuItems = document.querySelectorAll('.sidebar-menu a');
    
    menuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active class from all items
            document.querySelectorAll('.sidebar-menu li').forEach(li => {
                li.classList.remove('active');
            });
            
            // Add active class to clicked item
            item.parentElement.classList.add('active');
            
            // Close sidebar on mobile after selection
            if (window.innerWidth <= 768) {
                sidebar.classList.remove('active');
            }
        });
    });
}

// Initialize dashboard
function initializeDashboard() {
    populateOrdersTable();
    initializeCharts();
    animateCounters();
    simulateRealTimeUpdates();
    initializeSearch();
    initializeSidebarMenu();
}

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', initializeDashboard);

// Handle window resize
window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
        sidebar.classList.remove('active');
    }
});

// Export functions for potential external use
window.dashboardAPI = {
    updateStats: (newStats) => {
        Object.keys(newStats).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                element.textContent = newStats[key];
            }
        });
    },
    addOrder: (order) => {
        dashboardData.recentOrders.unshift(order);
        if (dashboardData.recentOrders.length > 10) {
            dashboardData.recentOrders.pop();
        }
        populateOrdersTable();
    },
    refreshCharts: () => {
        initializeCharts();
    }
};