/* app.js - site logic (vanilla JS) */
(function() {
  'use strict';

  const COMMENT_KEY = 'commentsData';

  // Utility: safely parse localStorage JSON
  function getStoredComments() {
    try {
      const raw = localStorage.getItem(COMMENT_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.warn('Failed to parse comments from storage', e);
      return [];
    }
  }

  function saveComments(comments) {
    try {
      localStorage.setItem(COMMENT_KEY, JSON.stringify(comments));
    } catch (e) {
      console.warn('Failed to save comments', e);
    }
  }

  function addComment(name, text) {
    const comments = getStoredComments();
    const now = new Date();
    comments.push({
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      name: name.trim(),
      text: text.trim(),
      createdAt: now.toISOString()
    });
    saveComments(comments);
    return comments;
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleString();
    } catch { return iso; }
  }

  // Render All Comments (comments.html)
  function renderAllComments() {
    const container = document.getElementById('all-comments-list');
    if (!container) return;
    const comments = getStoredComments();
    container.innerHTML = '';
    if (!comments.length) {
      container.innerHTML = '<p class="muted">No comments yet. Be the first!</p>';
      return;
    }
    // Sort by createdAt ascending for original order; newest last
    comments.sort((a,b) => new Date(a.createdAt) - new Date(b.createdAt));
    comments.forEach(c => {
      container.appendChild(createCommentCard(c));
    });
  }

  // Render Latest 3 (index.html)
  function renderLatestComments() {
    const container = document.getElementById('latest-comments-list');
    if (!container) return;
    const comments = getStoredComments();
    container.innerHTML = '';
    if (!comments.length) {
      container.innerHTML = '<p class="muted">No comments yet.</p>';
      return;
    }
    // Newest first
    comments.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
    comments.slice(0,3).forEach(c => {
      container.appendChild(createCommentCard(c));
    });
  }

  function createCommentCard(c) {
    const card = document.createElement('div');
    card.className = 'card comment-card';
    const title = document.createElement('h3');
    title.className = 'card-title';
    title.textContent = c.name || 'Anonymous';
    const meta = document.createElement('div');
    meta.className = 'card-meta';
    meta.textContent = formatDate(c.createdAt);
    const text = document.createElement('p');
    text.className = 'comment-text';
    text.textContent = c.text;
    card.append(title, meta, text);
    return card;
  }

  // Handle comment form submission
  function initCommentForm() {
    const form = document.getElementById('comment-form');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('comment-name');
      const textInput = document.getElementById('comment-text');
      const name = nameInput.value.trim();
      const text = textInput.value.trim();
      if (!name || !text) {
        alert('Please enter both name and comment.');
        return;
      }
      addComment(name, text);
      nameInput.value = '';
      textInput.value = '';
      renderAllComments();
      renderLatestComments();
    });
  }

  // Gallery loader (gallery.html)
  async function loadGallery() {
    const grid = document.getElementById('gallery-grid');
    if (!grid) return;
    grid.innerHTML = '<p class="muted">Loading gallery...</p>';
    try {
      const res = await fetch('data/gallery.json');
      if (!res.ok) throw new Error('Failed to fetch gallery');
      const items = await res.json();
      grid.innerHTML = '';
      if (!Array.isArray(items) || !items.length) {
        grid.innerHTML = '<p class="muted">No gallery items found.</p>';
        return;
      }
      items.forEach(item => {
        grid.appendChild(createGalleryItem(item));
      });
    } catch (err) {
      console.error(err);
      grid.innerHTML = '<p class="muted">Error loading gallery.</p>';
    }
  }

  function createGalleryItem(item) {
    const div = document.createElement('div');
    div.className = 'gallery-item';
    const img = document.createElement('img');
    img.src = item.url;
    img.alt = item.title || 'Gallery image';
    const h3 = document.createElement('h3');
    h3.textContent = item.title || 'Untitled';
    div.append(img, h3);
    return div;
  }

  // Contact form (contact.html)
  function initContactForm() {
    const form = document.getElementById('contact-form');
    const successBox = document.getElementById('contact-success');
    if (!form || !successBox) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      // Simple front-end validation
      const name = form.querySelector('[name="name"]').value.trim();
      const email = form.querySelector('[name="email"]').value.trim();
      const message = form.querySelector('[name="message"]').value.trim();
      if (!name || !email || !message) {
        alert('Please fill out all fields.');
        return;
      }
      successBox.textContent = 'Message received! (Demo only, no data sent)';
      successBox.hidden = false;
      form.reset();
    });
  }

  // Navigation active highlight
  function highlightActiveNav() {
    const page = document.body.dataset.page;
    document.querySelectorAll('.main-nav a').forEach(a => {
      const href = a.getAttribute('href');
      if (page === 'home' && href.includes('index')) {
        a.classList.add('active');
      } else if (page && href.includes(page)) {
        a.classList.add('active');
      }
    });
  }

  // Footer year
  function setYear() {
    const el = document.getElementById('year');
    if (el) el.textContent = new Date().getFullYear();
  }

  // Init per page
  document.addEventListener('DOMContentLoaded', () => {
    highlightActiveNav();
    setYear();
    const page = document.body.dataset.page;
    switch(page) {
      case 'home':
        renderLatestComments();
        break;
      case 'comments':
        initCommentForm();
        renderAllComments();
        break;
      case 'gallery':
        loadGallery();
        break;
      case 'contact':
        initContactForm();
        break;
    }
  });
})();
