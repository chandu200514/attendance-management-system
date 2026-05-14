document.addEventListener('DOMContentLoaded', () => {
    Components.renderSidebar('schedule');
    Components.renderTopnav('My Schedule');

    const tbody = document.getElementById('schedule-tbody');
    const modal = document.getElementById('subject-modal');
    const form = document.getElementById('subject-form');
    
    let timetable = Store.getTimetable();

    function renderTimetable() {
        tbody.innerHTML = '';
        
        timetable.forEach(daySchedule => {
            const tr = document.createElement('tr');
            
            let subjectsHtml = '';
            
            if (daySchedule.subjects.length === 0) {
                subjectsHtml = `<span style="color: var(--text-secondary); font-size: 0.875rem; font-style: italic;">No periods</span>`;
            } else {
                // Sort by time
                daySchedule.subjects.sort((a, b) => a.time.localeCompare(b.time));
                
                daySchedule.subjects.forEach(subj => {
                    subjectsHtml += `
                        <div class="period-pill">
                            <span>${subj.name}</span>
                            <span class="period-time">${subj.time}</span>
                            <button class="delete-period delete-subj" data-day="${daySchedule.day}" data-id="${subj.id}" title="Delete period">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    `;
                });
            }

            tr.innerHTML = `
                <td style="font-weight: 600;">${daySchedule.day}</td>
                <td>
                    <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center;">
                        ${subjectsHtml}
                    </div>
                </td>
                <td style="text-align: center;">
                    <button class="btn btn-primary btn-sm add-subj" data-day="${daySchedule.day}">
                        <i class="fas fa-plus"></i> Add
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Event listeners for generated buttons
        document.querySelectorAll('.add-subj').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const day = e.currentTarget.getAttribute('data-day');
                document.getElementById('modal-day-name').innerText = day;
                document.getElementById('subject-day').value = day;
                form.reset();
                modal.classList.add('active');
            });
        });

        document.querySelectorAll('.delete-subj').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const day = e.currentTarget.getAttribute('data-day');
                const subjId = e.currentTarget.getAttribute('data-id');
                deleteSubject(day, subjId);
            });
        });
    }

    function deleteSubject(day, subjId) {
        if(confirm('Delete this subject from the schedule?')) {
            const dayIndex = timetable.findIndex(d => d.day === day);
            if(dayIndex >= 0) {
                timetable[dayIndex].subjects = timetable[dayIndex].subjects.filter(s => s.id !== subjId);
                Store.saveTimetable(timetable);
                renderTimetable();
            }
        }
    }

    // Modal close
    document.querySelectorAll('.close-modal, .close-modal-btn').forEach(btn => {
        btn.addEventListener('click', () => modal.classList.remove('active'));
    });

    // Form submit
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const day = document.getElementById('subject-day').value;
        const name = document.getElementById('subject-name').value;
        const time = document.getElementById('subject-time').value;

        const dayIndex = timetable.findIndex(d => d.day === day);
        if(dayIndex >= 0) {
            timetable[dayIndex].subjects.push({
                id: 'SUBJ_' + Date.now(),
                name,
                time
            });
            Store.saveTimetable(timetable);
            modal.classList.remove('active');
            renderTimetable();
        }
    });

    renderTimetable();
});
