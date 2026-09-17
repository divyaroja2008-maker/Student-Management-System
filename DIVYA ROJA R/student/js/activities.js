/**
 * activities.js - Curriculum & Co-Curricular Activity Management Module
 */

const ActivitiesModule = {
  currentTab: 'ALL', // 'ALL', 'Upcoming', 'Completed'
  currentCategory: 'ALL',
  searchQuery: '',
  editingActivityId: null,

  init() {
    this.render();
  },

  getFilteredActivities() {
    let activities = StorageService.getActivities();
    const today = new Date().toISOString().split('T')[0];

    // Automatically synchronize status based on date if needed
    activities = activities.map(act => {
      const calculatedStatus = act.date >= today ? 'Upcoming' : 'Completed';
      return { ...act, status: act.status || calculatedStatus };
    });

    if (this.currentTab !== 'ALL') {
      activities = activities.filter(a => a.status === this.currentTab);
    }

    if (this.currentCategory !== 'ALL') {
      activities = activities.filter(a => a.category === this.currentCategory);
    }

    if (this.searchQuery.trim() !== '') {
      const q = this.searchQuery.toLowerCase().trim();
      activities = activities.filter(a =>
        a.name.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      );
    }

    return activities;
  },

  render() {
    const container = document.getElementById('activities-cards-container');
    if (!container) return;

    const activities = this.getFilteredActivities();
    const students = StorageService.getStudents();

    if (activities.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-state-icon"><i class="fa-solid fa-trophy"></i></div>
          <h4>No Activities Found</h4>
          <p>No co-curricular events match your current filter selection.</p>
          <button class="btn btn-primary" onclick="ActivitiesModule.openAddModal()">
            <i class="fa-solid fa-plus"></i> Add New Activity
          </button>
        </div>
      `;
      return;
    }

    const categoryIcons = {
      'Technical': 'fa-solid fa-laptop-code',
      'Sports': 'fa-solid fa-futbol',
      'Cultural': 'fa-solid fa-masks-theater',
      'Academic': 'fa-solid fa-book-open',
      'Workshop': 'fa-solid fa-screwdriver-wrench',
      'Seminar': 'fa-solid fa-chalkboard-user'
    };

    container.innerHTML = activities.map(act => {
      const icon = categoryIcons[act.category] || 'fa-solid fa-trophy';
      const statusBadge = act.status === 'Upcoming' ? 'badge-warning' : 'badge-success';

      const participantStudents = (act.participants || []).map(id => students.find(s => s.id === id)).filter(Boolean);

      return `
        <div class="card" style="display: flex; flex-direction: column;">
          <div class="card-header">
            <div style="display: flex; align-items: center; gap: 10px;">
              <div class="stat-icon-box primary" style="width: 40px; height: 40px; font-size: 1rem;">
                <i class="${icon}"></i>
              </div>
              <div>
                <h3 style="font-size: 1rem; margin-bottom: 2px;">${escapeHtml(act.name)}</h3>
                <span class="badge badge-neutral">${escapeHtml(act.category)}</span>
              </div>
            </div>
            <span class="badge ${statusBadge}">${act.status}</span>
          </div>

          <div class="card-body" style="flex: 1;">
            <p style="font-size: 0.88rem; color: var(--text-muted); margin-bottom: 16px; line-height: 1.5;">
              ${escapeHtml(act.description)}
            </p>

            <div style="font-size: 0.82rem; color: var(--text-subtle); margin-bottom: 14px; display: flex; align-items: center; gap: 6px;">
              <i class="fa-regular fa-calendar" style="color: var(--primary);"></i>
              <strong>Event Date:</strong> ${act.date}
            </div>

            <!-- Participant Avatars -->
            <div style="margin-top: 10px;">
              <div style="font-size: 0.78rem; font-weight: 700; text-transform: uppercase; color: var(--text-muted); margin-bottom: 8px;">
                Enrolled Students (${participantStudents.length}):
              </div>
              <div style="display: flex; flex-wrap: wrap; gap: 6px;">
                ${participantStudents.length > 0 ? participantStudents.map(p => `
                  <span class="badge badge-neutral" style="cursor: pointer;" onclick="StudentsModule.viewProfile('${p.id}')">
                    <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background-color: ${p.avatarColor || '#4f46e5'}; margin-right: 4px;"></span>
                    ${escapeHtml(p.name)}
                  </span>
                `).join('') : '<span style="font-size: 0.8rem; color: var(--text-subtle);">No students tagged</span>'}
              </div>
            </div>
          </div>

          <div class="card-footer" style="display: flex; justify-content: flex-end; gap: 8px;">
            <button class="btn btn-sm btn-secondary" onclick="ActivitiesModule.openEditModal('${act.id}')">
              <i class="fa-solid fa-pen"></i> Edit
            </button>
            <button class="btn btn-sm btn-danger" onclick="ActivitiesModule.confirmDelete('${act.id}')">
              <i class="fa-solid fa-trash"></i> Delete
            </button>
          </div>
        </div>
      `;
    }).join('');
  },

  setTab(tab, btnEl) {
    this.currentTab = tab;
    const parent = btnEl.parentElement;
    parent.querySelectorAll('button').forEach(b => b.className = 'btn btn-sm btn-outline');
    btnEl.className = 'btn btn-sm btn-outline-primary';
    this.render();
  },

  handleFilterCategory(cat) {
    this.currentCategory = cat;
    this.render();
  },

  handleSearch(query) {
    this.searchQuery = query;
    this.render();
  },

  openAddModal() {
    this.editingActivityId = null;
    document.getElementById('activity-modal-title').textContent = 'Add Co-Curricular Activity';
    document.getElementById('activity-form').reset();
    clearFormErrors('activity-form');
    this.populateParticipantsCheckboxes();
    openModal('activity-modal');
  },

  openEditModal(actId) {
    const activities = StorageService.getActivities();
    const act = activities.find(a => a.id === actId);
    if (!act) return;

    this.editingActivityId = actId;
    document.getElementById('activity-modal-title').textContent = 'Edit Activity Details';
    clearFormErrors('activity-form');

    document.getElementById('activity-form-name').value = act.name;
    document.getElementById('activity-form-date').value = act.date;
    document.getElementById('activity-form-category').value = act.category;
    document.getElementById('activity-form-desc').value = act.description;

    this.populateParticipantsCheckboxes(act.participants || []);
    openModal('activity-modal');
  },

  populateParticipantsCheckboxes(selectedIds = []) {
    const container = document.getElementById('activity-participants-list');
    if (!container) return;

    const students = StorageService.getStudents();
    container.innerHTML = students.map(s => {
      const isChecked = selectedIds.includes(s.id) ? 'checked' : '';
      return `
        <label style="display: flex; align-items: center; gap: 8px; font-size: 0.85rem; padding: 4px 0; cursor: pointer;">
          <input type="checkbox" name="activity-participant" value="${s.id}" ${isChecked}>
          <span>${escapeHtml(s.name)} (${escapeHtml(s.regNo)})</span>
        </label>
      `;
    }).join('');
  },

  saveActivity(event) {
    event.preventDefault();

    const name = document.getElementById('activity-form-name').value.trim();
    const date = document.getElementById('activity-form-date').value;
    const category = document.getElementById('activity-form-category').value;
    const desc = document.getElementById('activity-form-desc').value.trim();

    const checkboxes = document.querySelectorAll('input[name="activity-participant"]:checked');
    const participants = Array.from(checkboxes).map(cb => cb.value);

    let isValid = true;
    clearFormErrors('activity-form');

    if (!name) {
      setFieldError('activity-form-name', 'Activity name is required');
      isValid = false;
    }

    if (!date) {
      setFieldError('activity-form-date', 'Activity date is required');
      isValid = false;
    }

    if (!desc) {
      setFieldError('activity-form-desc', 'Description is required');
      isValid = false;
    }

    if (!isValid) return;

    const today = new Date().toISOString().split('T')[0];
    const status = date >= today ? 'Upcoming' : 'Completed';

    let activities = StorageService.getActivities();

    if (this.editingActivityId) {
      const idx = activities.findIndex(a => a.id === this.editingActivityId);
      if (idx !== -1) {
        activities[idx] = {
          ...activities[idx],
          name,
          date,
          category,
          description: desc,
          participants,
          status
        };
        showToast('Updated', `Activity "${name}" updated successfully.`, 'success');
      }
    } else {
      const newAct = {
        id: 'act_' + Date.now(),
        name,
        date,
        category,
        description: desc,
        participants,
        status
      };
      activities.unshift(newAct);
      showToast('Created', `Activity "${name}" created successfully.`, 'success');
    }

    StorageService.saveActivities(activities);
    closeModal('activity-modal');
    this.render();
    DashboardModule.render();
  },

  confirmDelete(actId) {
    const act = StorageService.getActivities().find(a => a.id === actId);
    if (!act) return;

    showConfirmModal(
      'Delete Activity',
      `Are you sure you want to delete activity <strong>${escapeHtml(act.name)}</strong>?`,
      () => {
        let updated = StorageService.getActivities().filter(a => a.id !== actId);
        StorageService.saveActivities(updated);
        showToast('Deleted', 'Activity removed.', 'info');
        this.render();
        DashboardModule.render();
      }
    );
  }
};
