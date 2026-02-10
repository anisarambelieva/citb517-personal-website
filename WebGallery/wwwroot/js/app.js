/* app.js - site logic (vanilla JS, now using API for comments) */
(function () {
  'use strict';

  const COMMENTS_API = '/api/comments';
  let commentsCache = [];

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleString();
    } catch {
      return iso;
    }
  }

  async function fetchComments(limit = 20) {
    const res = await fetch(`${COMMENTS_API}?limit=${encodeURIComponent(limit)}`, {
      credentials: 'same-origin'
    });

    if (!res.ok) throw new Error('Failed to fetch comments');
    return await res.json();
  }

  async function postComment(name, text) {
    const res = await fetch(COMMENTS_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ name: name.trim(), text: text.trim() })
    });

    if (!res.ok) {
      const message = await extractError(res, 'Failed to submit comment');
      throw new Error(message);
    }

    return await res.json();
  }

  async function extractError(res, fallback) {
    try {
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const body = await res.json();
        if (body) {
          if (body.errors) {
            // Flatten ModelState errors
            const msgs = Object.values(body.errors).flat().join('\n');
            if (msgs) return msgs;
          }
          if (body.title) return body.title;
          if (body.detail) return body.detail;
        }
      } else {
        const text = await res.text();
        if (text) return `${fallback} (${res.status}): ${text.substring(0, 200)}`;
      }
    } catch (err) {
      console.warn('Failed to parse error response', err);
    }
    return `${fallback} (status ${res.status})`;
  }

  function renderAllComments(list = commentsCache) {
    const container = document.getElementById('all-comments-list');
    if (!container) return;
    container.innerHTML = '';
    if (!list.length) {
      container.innerHTML = '<p class="muted">No comments yet. Be the first!</p>';
      return;
    }

    list.forEach(c => {
      container.appendChild(createCommentCard(c));
    });
  }

  function renderLatestComments(list = commentsCache) {
    const container = document.getElementById('latest-comments-list');
    if (!container) return;
    container.innerHTML = '';
    if (!list.length) {
      container.innerHTML = '<p class="muted">No comments yet.</p>';
      return;
    }
    list.slice(0, 3).forEach(c => {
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

  function showCommentsError(message) {
    const container = document.getElementById('all-comments-list') || document.getElementById('latest-comments-list');
    if (container) container.innerHTML = `<p class="muted">${message}</p>`;
  }

  async function refreshComments(limit = 20) {
    try {
      commentsCache = await fetchComments(limit);
      renderAllComments();
      renderLatestComments();
    } catch (err) {
      console.error(err);
      showCommentsError('Unable to load comments right now.');
    }
  }

  // Handle comment form submission
  function initCommentForm() {
    const form = document.getElementById('comment-form');
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('comment-name');
      const textInput = document.getElementById('comment-text');
      const name = nameInput.value.trim();
      const text = textInput.value.trim();

      if (!name || !text) {
        alert('Please enter both name and comment.');
        return;
      }

      try {
        await postComment(name, text);
        nameInput.value = '';
        textInput.value = '';
        await refreshComments();
      } catch (err) {
        console.error(err);
        alert('Failed to submit comment. Please try again.');
      }
    });
  }

  // Gallery loader (gallery.html)
  async function loadGallery() {
    const grid = document.getElementById('gallery-grid');
    if (!grid) return;
    grid.innerHTML = '<p class="muted">Loading gallery...</p>';

    try {
      const res = await fetch('/data/gallery.json');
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
    switch (page) {
      case 'home':
        refreshComments();
        break;
      case 'comments':
        initCommentForm();
        refreshComments();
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
