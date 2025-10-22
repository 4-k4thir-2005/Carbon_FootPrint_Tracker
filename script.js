// Initialize data from localStorage
let activities = JSON.parse(localStorage.getItem('carbonActivities')) || [];

// Update stats on page load
updateStats();
displayActivities();

function addActivity() {
    const transport = parseFloat(document.getElementById('transport').value);
    const transportKm = parseFloat(document.getElementById('transportKm').value) || 0;
    const energy = parseFloat(document.getElementById('energy').value);
    const energyAmount = parseFloat(document.getElementById('energyAmount').value) || 0;
    const food = parseFloat(document.getElementById('food').value);
    const waste = parseFloat(document.getElementById('waste').value) || 0;

    // Calculate total CO2
    const transportCO2 = transport * transportKm;
    const energyCO2 = energy * energyAmount;
    const foodCO2 = food;
    const wasteCO2 = waste * 2.5; // Average CO2 per kg of waste

    const totalCO2 = transportCO2 + energyCO2 + foodCO2 + wasteCO2;

    if (totalCO2 === 0) {
        alert('Please add at least one activity!');
        return;
    }

    // Create activity object
    const activity = {
        date: new Date().toISOString(),
        transport: transportCO2,
        energy: energyCO2,
        food: foodCO2,
        waste: wasteCO2,
        total: totalCO2
    };

    // Add to activities array
    activities.unshift(activity);
    
    // Save to localStorage
    localStorage.setItem('carbonActivities', JSON.stringify(activities));

    // Update display
    updateStats();
    displayActivities();

    // Reset form
    document.getElementById('transport').value = '0';
    document.getElementById('transportKm').value = '';
    document.getElementById('energy').value = '0';
    document.getElementById('energyAmount').value = '';
    document.getElementById('food').value = '0';
    document.getElementById('waste').value = '';

    // Show success message
    alert(`Activity added! CO₂ emissions: ${totalCO2.toFixed(2)} kg`);
}

function updateStats() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    let todayTotal = 0;
    let weekTotal = 0;
    let monthTotal = 0;

    activities.forEach(activity => {
        const activityDate = new Date(activity.date);
        
        if (activityDate >= today) {
            todayTotal += activity.total;
        }
        if (activityDate >= weekAgo) {
            weekTotal += activity.total;
        }
        if (activityDate >= monthStart) {
            monthTotal += activity.total;
        }
    });

    document.getElementById('todayTotal').textContent = `${todayTotal.toFixed(2)} kg`;
    document.getElementById('weekTotal').textContent = `${weekTotal.toFixed(2)} kg`;
    document.getElementById('monthTotal').textContent = `${monthTotal.toFixed(2)} kg`;
}

function displayActivities() {
    const activityList = document.getElementById('activityList');
    
    if (activities.length === 0) {
        activityList.innerHTML = '<p style="text-align: center; color: #999;">No activities yet. Start tracking!</p>';
        return;
    }

    activityList.innerHTML = activities.slice(0, 10).map(activity => {
        const date = new Date(activity.date);
        const dateStr = date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
        
        return `
            <div class="activity-item">
                <div>
                    <div class="date">${dateStr}</div>
                    <div style="font-size: 0.9em; margin-top: 5px;">
                        ${activity.transport > 0 ? `🚗 ${activity.transport.toFixed(2)}kg ` : ''}
                        ${activity.energy > 0 ? `💡 ${activity.energy.toFixed(2)}kg ` : ''}
                        ${activity.food > 0 ? `🍔 ${activity.food.toFixed(2)}kg ` : ''}
                        ${activity.waste > 0 ? `🗑️ ${activity.waste.toFixed(2)}kg` : ''}
                    </div>
                </div>
                <div class="emission">${activity.total.toFixed(2)} kg CO₂</div>
            </div>
        `;
    }).join('');
}

function clearHistory() {
    if (confirm('Are you sure you want to clear all history?')) {
        activities = [];
        localStorage.removeItem('carbonActivities');
        updateStats();
        displayActivities();
    }
}
