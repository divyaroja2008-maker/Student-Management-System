/**
 * announcements.js - College Noticeboard & Campus Announcements Module
 */

const AnnouncementsModule = {
  currentCategory: 'ALL',
  searchQuery: '',
  editingAnnId: null,

  init() {
    this.render();
  },

  getFilteredAnnouncements() {
    let list = StorageService.getAnnouncements();

    if (this.currentCategory !== 'ALL') {
      list = list.filter(a => a.category === this.currentCategory);
    }

    if (this.searchQuery.trim() !== '') {
      const q = this.searchQuery.toLowerCase().trim();
      list = list.filter(a =>
        a.title.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      );
    }

    return list;
  },

  render() {
    const container = document.getElementById('announcements-feed');
    if (!container) return;

    const list = this.getFilteredAnnouncements();

    if (list.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon"><i class="fa-solid fa-bullhorn"></i></div>
          <h4>No Announcements Found</h4>
          <p>There are no active notices matching your filter.</p>
          <button class="btn btn-primary" onclick="AnnouncementsModule.openAddModal()">
            <i class="fa-solid fa-plus"></i> Post Announcement
          </button>
        </div>
      `;
      return;
    }

    container.innerHTML = list.map(ann => {
      const priorityClass = ann.priority === 'High' ? 'badge-danger' : ann.priority === 'Medium' ? 'badge-warning' : 'badge-info';

      return `
        <div class="announcement-card">
          <div class="announcement-icon-wrap">
            <i class="fa-solid fa-bullhorn"></i>
          </div>
          <div class="announcement-content">
            <div class="announcement-top-line">
              <h3 class="announcement-title">${escapeHtml(ann.title)}</h3>
              <div style="display: flex; gap: 8px; align-items: center;">
                <span class="badge ${priorityClass}">Priority: ${escapeHtml(ann.priority || 'Normal')}</span>
                <span class="badge badge-neutral">${escapeHtml(ann.category)}</span>
              </div>
            </div>
            <p class="announcement-desc">${escapeHtml(ann.description)}</p>
            <div class="announcement-meta">
              <span><i class="fa-regular fa-calendar" style="color: var(--primary);"></i> Published: ${ann.date}</span>
              <div style="margin-left: auto; display: flex; gap: 6px;">
                <button class="btn btn-sm btn-secondary btn-icon-only" title="Edit" onclick="AnnouncementsModule.openEditModal('${ann.id}')">
                  <i class="fa-solid fa-pen"></i>
                </button>
                <button class="btn btn-sm btn-danger btn-icon-only" title="Delete" onclick="AnnouncementsModule.confirmDelete('${ann.id}')">
                  <i class="fa-solid fa-trash"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  },

  handleCategoryFilter(cat) {
    this.currentCategory = cat;
    this.render();
  },

  handleSearch(q) {
    this.searchQuery = q;
    this.render();
  },

  openAddModal() {
    this.editingAnnId = null;
    document.getElementById('ann-modal-title').textContent = 'Post Campus Announcement';
    document.getElementById('ann-form').reset();
    clearFormErrors('ann-form');
    document.getElementById('ann-form-date').value = new Date().toISOString().split('T')[0];
    openModal('ann-modal');
  },

  openEditModal(annId) {
    const list = StorageService.getAnnouncements();
    const ann = list.find(a => a.id === annId);
    if (!ann) return;

    this.editingAnnId = annId;
    document.getElementById('ann-modal-title').textContent = 'Edit Announcement';
    clearFormErrors('ann-form');

    document.getElementById('ann-form-title').value = ann.title;
    document.getElementById('ann-form-category').value = ann.category;
    document.getElementById('ann-form-priority').value = ann.priority || 'Medium';
    document.getElementById('ann-form-date').value = ann.date;
    document.getElementById('ann-form-desc').value = ann.description;

    openModal('ann-modal');
  },

  saveAnnouncement(event) {
    event.preventDefault();

    const title = document.getElementById('ann-form-title').value.trim();
    const category = document.getElementById('ann-form-category').value;
    const priority = document.getElementById('ann-form-priority').value;
    const date = document.getElementById('ann-form-date').value;
    const description = document.getElementById('ann-form-desc').value.trim();

    let isValid = true;
    clearFormErrors('ann-form');

    if (!title) {
      setFieldError('ann-form-title', 'Announcement title is required');
      isValid = false;
    }

    if (!date) {
      setFieldError('ann-form-date', 'Date is required');
      isValid = false;
    }

    if (!description) {
      setFieldError('ann-form-desc', 'Description is required');
      isValid = false;
    }

    if (!isValid) return;

    let list = StorageService.getAnnouncements();

    if (this.editingAnnId) {
      const idx = list.findIndex(a => a.id === this.editingAnnId);
      if (idx !== -1) {
        list[idx] = {
          ...list[idx],
          title,
          category,
          priority,
          date,
          description
        };
        showToast('Updated', 'Announcement updated successfully.', 'success');
      }
    } else {
      const newAnn = {
        id: 'ann_' + Date.now(),
        title,
        category,
        priority,
        date,
        description
      };
      list.unshift(newAnn);
      showToast('Posted', 'New announcement broadcasted.', 'success');
    }

    StorageService.saveAnnouncements(list);
    closeModal('ann-modal');
    this.render();
    DashboardModule.render();
  },

  confirmDelete(annId) {
    const list = StorageService.getAnnouncements();
    const ann = list.find(a => a.id === annId);
    if (!ann) return;

    showConfirmModal(
      'Delete Announcement',
      `Are you sure you want to delete notice <strong>"${escapeHtml(ann.title)}"</strong>?`,
      () => {
        let updated = StorageService.getAnnouncements().filter(a => a.id !== annId);
        StorageService.saveAnnouncements(updated);
        showToast('Deleted', 'Announcement removed.', 'info');
        this.render();
        DashboardModule.render();
      }
    );
  }
};
