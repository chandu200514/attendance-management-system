document.addEventListener('DOMContentLoaded', () => {
    Components.renderSidebar('dashboard');
    Components.renderTopnav('My Dashboard');

    setTimeout(() => {
        renderDashboard();
    }, 300);
});

function renderDashboard() {
    const stats = Store.calculateStats();
    
    // Render Overall Progress
    const progressObj = document.getElementById('overall-progress');
    const valueObj = document.getElementById('overall-value');
    const mainAlert = document.getElementById('main-alert');
    const bunkMeter = document.getElementById('bunk-meter');

    if (stats.totalClasses === 0) {
        valueObj.innerText = 'N/A';
        bunkMeter.style.display = 'block';
        bunkMeter.className = 'bunk-meter';
        bunkMeter.style.background = 'var(--input-bg)';
        bunkMeter.style.color = 'var(--text-secondary)';
        bunkMeter.innerText = 'Start tracking attendance to see your stats.';
    } else {
        const targetValue = stats.overall;
        let color = 'var(--success)';
        if (targetValue < 75) {
            color = 'var(--danger)';
            mainAlert.style.display = 'flex'; // Show Warning Alert
        } else if (targetValue <= 80) {
            color = 'var(--warning)';
        }

        // Animate Circle
        const duration = 1500;
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const value = Math.floor(progress * targetValue);
            
            valueObj.innerText = `${value}%`;
            progressObj.style.background = `conic-gradient(${color} ${value * 3.6}deg, var(--border-color) 0deg)`;

            if (progress < 1) window.requestAnimationFrame(step);
        };
        window.requestAnimationFrame(step);

        // Calculate Bunk Meter Logic (Target 75%)
        // Formula: (Attended + Future_Attended) / (Total + Future_Attended + Future_Bunked) >= 0.75
        
        bunkMeter.style.display = 'block';
        if (targetValue >= 75) {
            // Find how many you can bunk safely
            // (Attended) / (Total + x) >= 0.75  =>  Attended >= 0.75 * Total + 0.75x => x <= (Attended - 0.75*Total) / 0.75
            const safeBunks = Math.floor((stats.attended - 0.75 * stats.totalClasses) / 0.75);
            bunkMeter.className = 'bunk-meter bunk-safe';
            
            if (safeBunks > 0) {
                bunkMeter.innerHTML = `<i class="fas fa-shield-check"></i> Safe Zone! You can bunk ${safeBunks} more class${safeBunks > 1 ? 'es' : ''}.`;
            } else {
                bunkMeter.innerHTML = `<i class="fas fa-exclamation-circle" style="color:var(--warning)"></i> Borderline! Don't miss any classes.`;
                bunkMeter.style.background = 'var(--warning-bg)';
                bunkMeter.style.color = 'var(--warning)';
                bunkMeter.style.borderColor = 'var(--warning)';
            }
        } else {
            // Find how many you MUST attend
            // (Attended + x) / (Total + x) >= 0.75 => Attended + x >= 0.75*Total + 0.75x => 0.25x >= 0.75*Total - Attended => x >= (0.75*Total - Attended) / 0.25
            const requiredClasses = Math.ceil((0.75 * stats.totalClasses - stats.attended) / 0.25);
            bunkMeter.className = 'bunk-meter bunk-danger';
            bunkMeter.innerHTML = `<i class="fas fa-skull-crossbones"></i> Danger! Attend the next ${requiredClasses} class${requiredClasses > 1 ? 'es' : ''} to reach 75%.`;
        }
    }

    // Render Subject Stats
    const subjectContainer = document.getElementById('subject-stats-container');
    const subjects = Object.keys(stats.subjects);
    
    if (subjects.length > 0) {
        let subjHtml = '';
        subjects.forEach(subjName => {
            const subj = stats.subjects[subjName];
            let barColor = 'var(--success)';
            if (subj.percentage < 75) barColor = 'var(--danger)';
            else if (subj.percentage <= 80) barColor = 'var(--warning)';

            subjHtml += `
                <div class="subject-card">
                    <h4>${subjName}</h4>
                    <div class="flex justify-between mb-1" style="font-size: 0.75rem; color: var(--text-secondary);">
                        <span>${subj.attended}/${subj.total} Classes</span>
                        <strong style="color: ${barColor};">${subj.percentage}%</strong>
                    </div>
                    <div class="progress-bar-container">
                        <div class="progress-bar" style="background-color: ${barColor}; width: 0%;" data-target="${subj.percentage}"></div>
                    </div>
                </div>
            `;
        });
        subjectContainer.innerHTML = subjHtml;

        // Animate Bars
        setTimeout(() => {
            document.querySelectorAll('.progress-bar').forEach(bar => {
                bar.style.width = bar.getAttribute('data-target') + '%';
            });
        }, 100);
    }

    // Render Quick Tasks
    const tasksContainer = document.getElementById('quick-tasks');
    const tasks = Store.getTasks().filter(t => !t.completed).slice(0, 3); // top 3 pending
    
    if (tasks.length > 0) {
        let tasksHtml = '';
        tasks.forEach(task => {
            const isLate = new Date(task.dueDate) < new Date(new Date().setHours(0,0,0,0));
            tasksHtml += `
                <div style="padding: 0.75rem; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center;">
                    <div style="font-weight: 500; font-size: 0.875rem;">${task.title}</div>
                    <div style="font-size: 0.75rem; color: ${isLate ? 'var(--danger)' : 'var(--text-secondary)'};">
                        ${isLate ? '<i class="fas fa-exclamation-circle"></i> Overdue' : task.dueDate}
                    </div>
                </div>
            `;
        });
        tasksContainer.innerHTML = tasksHtml;
    }
}
