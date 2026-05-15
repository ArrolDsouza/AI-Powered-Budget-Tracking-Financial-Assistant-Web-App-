const API_URL = 'http://localhost:3000/api';
const USER_ID = 1;
let currentMonth = new Date().toISOString().slice(0, 7);
let comparisonChart = null;
let trendChart = null;
let pieChart = null;


document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('monthSelector').value = currentMonth;
    loadDashboard();
    
    document.getElementById('monthSelector').addEventListener('change', (e) => {
        currentMonth = e.target.value;
        loadDashboard();
    });
    
    setupForms();
});


function showModal(modalId) {
    document.getElementById(modalId).classList.remove('hidden');
}

function hideModal(modalId) {
    document.getElementById(modalId).classList.add('hidden');
}


async function loadDashboard() {
    await loadTotals();
    await loadComparison();
}


async function loadTotals() {
    try {
        const [incomeRes, expenseRes] = await Promise.all([
            fetch(`${API_URL}/income/total?user_id=${USER_ID}&month=${currentMonth}`),
            fetch(`${API_URL}/expense/total?user_id=${USER_ID}&month=${currentMonth}`)
        ]);
        
        const incomeData = await incomeRes.json();
        const expenseData = await expenseRes.json();
        
        const income = incomeData.total || 0;
        const expenses = expenseData.total || 0;
        const savings = income - expenses;
        const savingsRate = income > 0 ? ((savings / income) * 100) : 0;
        
        document.getElementById('totalIncome').textContent = `₹${income.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
        document.getElementById('totalExpenses').textContent = `₹${expenses.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
        document.getElementById('savings').textContent = `₹${savings.toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
        document.getElementById('savingsRateValue').textContent = `${savingsRate.toFixed(1)}%`;
        
        
        const savingsEl = document.getElementById('savings');
        savingsEl.className = `text-3xl font-bold ${savings >= 0 ? 'text-blue-400' : 'text-rose-400'}`;
    } catch (error) {
        console.error('Error loading totals:', error);
        showNotification('Failed to load totals', 'error');
    }
}


async function loadComparison() {
    try {
        const response = await fetch(`${API_URL}/budget/comparison?user_id=${USER_ID}&month=${currentMonth}`);
        const data = await response.json();
        
        if (data.success && data.data.length > 0) {
            updateComparisonTable(data.data);
            updateComparisonChart(data.data);
            updatePieChart(data.data);
            updateBudgetProgress(data.data);
            updateTrendChart();
        } else {
            
            clearCharts();
            document.getElementById('comparisonBody').innerHTML = 
                `<tr><td colspan="6" class="text-center py-12 text-slate-500">
                    <svg class="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                    </svg>
                    No budget data available. Set a budget to start tracking!
                </td></tr>`;
            document.getElementById('budgetProgress').innerHTML = 
                '<p class="text-sm text-slate-400 text-center py-8">Set budgets to see progress</p>';
        }
    } catch (error) {
        console.error('Error loading comparison:', error);
        showNotification('Failed to load comparison data', 'error');
    }
}


function clearCharts() {
    if (comparisonChart) {
        comparisonChart.destroy();
        comparisonChart = null;
    }
    if (pieChart) {
        pieChart.destroy();
        pieChart = null;
    }
}


function updateComparisonTable(data) {
    const tbody = document.getElementById('comparisonBody');
    tbody.innerHTML = data.map(item => {
        const percentage = (parseFloat(item.actual_amount) / parseFloat(item.planned_amount)) * 100;
        return `
        <tr class="border-b border-slate-700/50 hover:bg-slate-800/30 transition-colors">
            <td class="py-4 px-4 font-medium">${item.category}</td>
            <td class="text-right py-4 px-4 text-slate-300">₹${parseFloat(item.planned_amount).toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
            <td class="text-right py-4 px-4 text-slate-300">₹${parseFloat(item.actual_amount).toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
            <td class="text-right py-4 px-4 font-semibold ${parseFloat(item.difference) >= 0 ? 'text-emerald-400' : 'text-rose-400'}">
                ₹${Math.abs(parseFloat(item.difference)).toLocaleString('en-IN', {minimumFractionDigits: 2})}
            </td>
            <td class="text-center py-4 px-4">
                <span class="status-badge status-${item.status}">
                    ${item.status === 'over' ? ' Over' : item.status === 'under' ? '✓ Under' : '✓ Perfect'}
                </span>
            </td>
            <td class="py-4 px-4">
                <div class="flex items-center gap-2">
                    <div class="flex-1 progress-bar">
                        <div class="progress-fill ${percentage > 100 ? 'bg-rose-500' : percentage > 80 ? 'bg-amber-500' : 'bg-emerald-500'}" 
                             style="width: ${Math.min(percentage, 100)}%"></div>
                    </div>
                    <span class="text-xs text-slate-400 w-12 text-right">${percentage.toFixed(0)}%</span>
                </div>
            </td>
        </tr>
    `}).join('');
}


function updateComparisonChart(data) {
    const ctx = document.getElementById('comparisonChart').getContext('2d');
    
    if (comparisonChart) {
        comparisonChart.destroy();
    }
    
    comparisonChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.map(item => item.category),
            datasets: [
                {
                    label: 'Budget',
                    data: data.map(item => parseFloat(item.planned_amount)),
                    backgroundColor: 'rgba(139, 92, 246, 0.8)',
                    borderColor: 'rgba(139, 92, 246, 1)',
                    borderWidth: 2,
                    borderRadius: 6
                },
                {
                    label: 'Spent',
                    data: data.map(item => parseFloat(item.actual_amount)),
                    backgroundColor: 'rgba(236, 72, 153, 0.8)',
                    borderColor: 'rgba(236, 72, 153, 1)',
                    borderWidth: 2,
                    borderRadius: 6
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#cbd5e1',
                        font: { size: 12, weight: '500' },
                        padding: 15
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    titleColor: '#e2e8f0',
                    bodyColor: '#cbd5e1',
                    borderColor: 'rgba(139, 92, 246, 0.5)',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: true,
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': ₹' + context.parsed.y.toLocaleString('en-IN', {minimumFractionDigits: 2});
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: 'rgba(203, 213, 225, 0.7)',
                        callback: function(value) {
                            return '₹' + value.toLocaleString('en-IN');
                        }
                    },
                    grid: {
                        color: 'rgba(100, 116, 139, 0.1)'
                    }
                },
                x: {
                    ticks: {
                        color: 'rgba(203, 213, 225, 0.7)'
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}


function updatePieChart(data) {
    const ctx = document.getElementById('pieChart').getContext('2d');
    
    if (pieChart) {
        pieChart.destroy();
    }
    
    const colors = [
        'rgba(139, 92, 246, 0.8)',
        'rgba(236, 72, 153, 0.8)',
        'rgba(59, 130, 246, 0.8)',
        'rgba(16, 185, 129, 0.8)',
        'rgba(245, 158, 11, 0.8)',
        'rgba(239, 68, 68, 0.8)',
        'rgba(99, 102, 241, 0.8)',
        'rgba(168, 85, 247, 0.8)'
    ];
    
    pieChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: data.map(item => item.category),
            datasets: [{
                data: data.map(item => parseFloat(item.actual_amount)),
                backgroundColor: colors,
                borderColor: '#0a0f1e',
                borderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        color: '#cbd5e1',
                        font: { size: 11 },
                        padding: 10,
                        generateLabels: function(chart) {
                            const data = chart.data;
                            return data.labels.map((label, i) => {
                                const value = data.datasets[0].data[i];
                                return {
                                    text: `${label}: ₹${value.toLocaleString('en-IN')}`,
                                    fillStyle: data.datasets[0].backgroundColor[i],
                                    hidden: false,
                                    index: i
                                };
                            });
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    titleColor: '#e2e8f0',
                    bodyColor: '#cbd5e1',
                    borderColor: 'rgba(139, 92, 246, 0.5)',
                    borderWidth: 1,
                    padding: 12,
                    callbacks: {
                        label: function(context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                            return `₹${context.parsed.toLocaleString('en-IN')} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}


function updateTrendChart() {
    const ctx = document.getElementById('trendChart').getContext('2d');
    
    if (trendChart) {
        trendChart.destroy();
    }
    
    
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const income = [45000, 47000, 46500, 48000, 50000, 52000];
    const expenses = [35000, 36000, 34000, 37000, 38000, 40000];
    
    trendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [
                {
                    label: 'Income',
                    data: income,
                    borderColor: 'rgba(16, 185, 129, 1)',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: 'rgba(16, 185, 129, 1)',
                    pointBorderColor: '#0a0f1e',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7
                },
                {
                    label: 'Expenses',
                    data: expenses,
                    borderColor: 'rgba(239, 68, 68, 1)',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: 'rgba(239, 68, 68, 1)',
                    pointBorderColor: '#0a0f1e',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#cbd5e1',
                        font: { size: 12, weight: '500' },
                        padding: 15
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    titleColor: '#e2e8f0',
                    bodyColor: '#cbd5e1',
                    borderColor: 'rgba(139, 92, 246, 0.5)',
                    borderWidth: 1,
                    padding: 12,
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': ₹' + context.parsed.y.toLocaleString('en-IN');
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: 'rgba(203, 213, 225, 0.7)',
                        callback: function(value) {
                            return '₹' + (value/1000) + 'K';
                        }
                    },
                    grid: {
                        color: 'rgba(100, 116, 139, 0.1)'
                    }
                },
                x: {
                    ticks: {
                        color: 'rgba(203, 213, 225, 0.7)'
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}


function updateBudgetProgress(data) {
    const container = document.getElementById('budgetProgress');
    container.innerHTML = data.map(item => {
        const percentage = (parseFloat(item.actual_amount) / parseFloat(item.planned_amount)) * 100;
        return `
            <div class="space-y-2">
                <div class="flex items-center justify-between text-sm">
                    <span class="text-slate-300">${item.category}</span>
                    <span class="text-slate-400">₹${parseFloat(item.actual_amount).toLocaleString('en-IN')} / ₹${parseFloat(item.planned_amount).toLocaleString('en-IN')}</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill ${percentage > 100 ? 'bg-rose-500' : percentage > 80 ? 'bg-amber-500' : 'bg-emerald-500'}" 
                         style="width: ${Math.min(percentage, 100)}%"></div>
                </div>
                <div class="text-xs text-right ${percentage > 100 ? 'text-rose-400' : 'text-slate-500'}">
                    ${percentage.toFixed(1)}% used
                </div>
            </div>
        `;
    }).join('');
}


function setupForms() {
    
    document.getElementById('incomeForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const data = {
            user_id: USER_ID,
            amount: parseFloat(document.getElementById('incomeAmount').value),
            source: document.getElementById('incomeSource').value,
            month: currentMonth
        };
        
        try {
            const response = await fetch(`${API_URL}/income/add`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            
            if (result.success) {
                hideModal('incomeModal');
                document.getElementById('incomeForm').reset();
                loadDashboard();
                showNotification(' Income added successfully!', 'success');
            } else {
                showNotification(' Error: ' + result.message, 'error');
            }
        } catch (error) {
            showNotification(' Error adding income: ' + error.message, 'error');
        }
    });
    
    
    document.getElementById('budgetForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const data = {
            user_id: USER_ID,
            category: document.getElementById('budgetCategory').value,
            planned_amount: parseFloat(document.getElementById('budgetAmount').value),
            month: currentMonth
        };
        
        try {
            const response = await fetch(`${API_URL}/budget/set`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            
            if (result.success) {
                hideModal('budgetModal');
                document.getElementById('budgetForm').reset();
                loadDashboard();
                showNotification(' Budget set successfully!', 'success');
            } else {
                showNotification(' Error: ' + result.message, 'error');
            }
        } catch (error) {
            showNotification(' Error setting budget: ' + error.message, 'error');
        }
    });
    
    document.getElementById('expenseForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const dateSpent = document.getElementById('expenseDate').value;
        const expenseMonth = dateSpent.slice(0, 7);
        
        const data = {
            user_id: USER_ID,
            category: document.getElementById('expenseCategory').value,
            amount: parseFloat(document.getElementById('expenseAmount').value),
            description: document.getElementById('expenseDescription').value,
            date_spent: dateSpent,
            month: expenseMonth
        };
        
        try {
            const response = await fetch(`${API_URL}/expense/add`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            
            if (result.success) {
                hideModal('expenseModal');
                document.getElementById('expenseForm').reset();
                loadDashboard();
                showNotification(' Expense added successfully!', 'success');
            } else {
                showNotification(' Error: ' + result.message, 'error');
            }
        } catch (error) {
            showNotification(' Error adding expense: ' + error.message, 'error');
        }
    });
}


function showNotification(message, type) {
    const toast = document.createElement('div');
    toast.className = `toast-notification fixed top-4 right-4 px-6 py-4 rounded-lg shadow-lg z-50 ${
        type === 'success' ? 'bg-emerald-500' : 'bg-rose-500'
    } text-white font-medium flex items-center gap-2`;
    
    const icon = type === 'success' 
        ? '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>'
        : '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>';
    
    toast.innerHTML = icon + '<span>' + message + '</span>';
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.transform = 'translateX(400px)';
        toast.style.opacity = '0';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}