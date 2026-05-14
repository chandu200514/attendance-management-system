document.addEventListener('DOMContentLoaded', () => {
    Components.renderSidebar('track');
    Components.renderTopnav('Track Attendance');

    const dateInput = document.getElementById('track-date');
    const dayOfWeekSpan = document.getElementById('day-of-week');
    const container = document.getElementById('classes-container');
    const toast = document.getElementById('toast');

    // Init Date
    const today = new Date();
    dateInput.value = today.toISOString().split('T')[0];

    function showToast(msg, isWarning = false) {
        toast.innerText = msg;
        toast.style.background = isWarning ? 'var(--warning)' : 'var(--success)';
        toast.style.transform = 'translateY(0)';
        toast.style.opacity = '1';
        setTimeout(() => {
            toast.style.transform = 'translateY(100px)';
            toast.style.opacity = '0';
        }, 3000);
    }

    function loadClassesForDate() {
        const dateStr = dateInput.value;
        if (!dateStr) return;

        const dateObj = new Date(dateStr);
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const dayName = days[dateObj.getDay()];
        
        dayOfWeekSpan.innerText = `(${dayName})`;

        const timetable = Store.getTimetable();
        const daySchedule = timetable.find(d => d.day === dayName);

        const attendanceData = Store.getAttendance();

        if (!daySchedule || daySchedule.subjects.length === 0) {
            container.innerHTML = `
                <div class="card glass text-center" style="padding: 3rem;">
                    <i class="fas fa-bed" style="font-size: 3rem; color: var(--primary); margin-bottom: 1rem;"></i>
                    <h3>No Classes Scheduled</h3>
                    <p>You have no classes scheduled for ${dayName}. Enjoy your free time!</p>
                </div>
            `;
            return;
        }

        let html = '';
        daySchedule.subjects.forEach(subj => {
            // Check if already marked
            const existingRecord = attendanceData.find(a => a.date === dateStr && a.subjectId === subj.id);
            let status = existingRecord ? existingRecord.status : 'Pending';

            let actionHtml = '';
            
            if (status === 'Pending') {
                actionHtml = `
                    <div class="action-btns">
                        <button class="btn btn-primary mark-btn" data-status="Present" data-id="${subj.id}" data-name="${subj.name}" style="background: var(--success);">Present</button>
                        <button class="btn btn-danger mark-btn" data-status="Absent" data-id="${subj.id}" data-name="${subj.name}">Absent</button>
                    </div>
                `;
            } else {
                const badgeClass = status === 'Present' ? 'badge-success' : 'badge-danger';
                actionHtml = `
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <span class="status-badge ${badgeClass}"><i class="fas ${status === 'Present' ? 'fa-check' : 'fa-times'}"></i> ${status}</span>
                        <button class="btn btn-secondary mark-btn" data-status="Pending" data-id="${subj.id}" data-name="${subj.name}">
                            <i class="fas fa-undo"></i> Reset
                        </button>
                    </div>
                `;
            }

            html += `
                <div class="track-card">
                    <div class="subject-details">
                        <h4>${subj.name}</h4>
                        <p><i class="far fa-clock"></i> ${subj.time}</p>
                    </div>
                    ${actionHtml}
                </div>
            `;
        });

        container.innerHTML = html;

        // Attach events
        document.querySelectorAll('.mark-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const subjId = e.currentTarget.getAttribute('data-id');
                const subjName = e.currentTarget.getAttribute('data-name');
                const status = e.currentTarget.getAttribute('data-status');
                
                if (status === 'Pending') {
                    // Reset case: we actually want to delete the record, but since Store doesn't have deleteAttendance, 
                    // we'll filter it out directly.
                    let att = Store.getAttendance();
                    att = att.filter(a => !(a.date === dateStr && a.subjectId === subjId));
                    Store.set('attendance', att);
                    showToast('Status Reset');
                } else {
                    Store.markAttendance(dateStr, subjId, subjName, status);
                    if(status === 'Present') showToast('Marked Present');
                    else showToast('Marked Absent', true);
                }
                
                // Re-render
                loadClassesForDate();
            });
        });
    }

    dateInput.addEventListener('change', loadClassesForDate);

    // Initial load
    loadClassesForDate();
});
