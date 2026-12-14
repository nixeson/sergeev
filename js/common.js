// js/common.js

// 1. Безопасный вывод текста (защита от XSS)
window.escapeHTML = function(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(/[&<>'"]/g, tag => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  }[tag] || tag));
};

// 2. Всплывающие уведомления (Toast) в стиле твоего сайта
window.showToast = function(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:9999;display:flex;flex-direction:column;gap:10px;';
    document.body.appendChild(container);
  }
  
  const toast = document.createElement('div');
  // Цвета в стиле твоего сайта (красный акцент для ошибки, зеленый для успеха, темный для инфо)
  const bgColor = type === 'success' ? '#2ecc71' : type === 'error' ? '#e63946' : '#121216';
  const borderColor = type === 'success' ? '#27ae60' : type === 'error' ? '#c0392b' : 'rgba(255,255,255,.1)';
  
  toast.style.cssText = `
    background: ${bgColor}; color: #fff; padding: 1rem 1.5rem; border-radius: 12px;
    font-family: 'Inter', sans-serif; font-weight: 600; font-size: 0.95rem;
    box-shadow: 0 10px 30px rgba(0,0,0,.5); border: 1px solid ${borderColor};
    transform: translateY(20px); opacity: 0; transition: all 0.3s ease;
  `;
  toast.textContent = message;
  container.appendChild(toast);
  
  requestAnimationFrame(() => {
    toast.style.transform = 'translateY(0)';
    toast.style.opacity = '1';
  });
  
  setTimeout(() => {
    toast.style.transform = 'translateY(20px)';
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
};

// 3. Красивое окно подтверждения (Да/Нет)
window.showConfirm = function(message, onConfirm) {
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.8);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;z-index:9999;opacity:0;transition:opacity 0.2s;';
  
  overlay.innerHTML = `
    <div style="background:#121216;border:1px solid rgba(255,255,255,.1);border-radius:20px;padding:2rem;width:min(400px, 90vw);color:#f0f0f5;font-family:'Inter',sans-serif;">
      <h3 style="margin-top:0;font-size:1.4rem;font-weight:900;letter-spacing:-.5px;">Подтвердите действие</h3>
      <p style="color:#86868b;margin-bottom:1.5rem;font-size:0.95rem;">${escapeHTML(message)}</p>
      <div style="display:flex;justify-content:flex-end;gap:1rem;">
        <button id="confCancel" style="padding:.6rem 1.2rem;border-radius:999px;border:1px solid rgba(255,255,255,.1);background:transparent;color:#f0f0f5;cursor:pointer;font-family:inherit;font-weight:600;">Отмена</button>
        <button id="confOk" style="padding:.6rem 1.2rem;border-radius:999px;border:none;background:#e63946;color:#fff;cursor:pointer;font-family:inherit;font-weight:600;">Да, продолжить</button>
      </div>
    </div>
  `;
  
  document.body.appendChild(overlay);
  requestAnimationFrame(() => overlay.style.opacity = '1');
  
  overlay.querySelector('#confCancel').onclick = () => {
    overlay.style.opacity = '0';
    setTimeout(() => overlay.remove(), 200);
  };
  overlay.querySelector('#confOk').onclick = () => {
    overlay.style.opacity = '0';
    setTimeout(() => overlay.remove(), 200);
    if (onConfirm) onConfirm();
  };
};

// 4. Инициализация при загрузке страницы (Колокольчик, кнопка выхода, проверка сессии)
document.addEventListener('DOMContentLoaded', () => {
  // Проверка авторизации (если функции Auth доступны)
  const user = (typeof Auth !== 'undefined' && Auth.current) ? Auth.current() : null;

  // Обработка кнопки "Выйти"
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.onclick = e => { 
      e.preventDefault(); 
      if (typeof Auth !== 'undefined' && Auth.logout) Auth.logout(); 
      localStorage.removeItem('contentlab_session');
      window.location.href = 'index.html'; 
    };
  }

  // Подмена кнопки "Войти" на "Личный кабинет", если пользователь авторизован
  const loginLink = document.getElementById('loginLink');
  if (loginLink && user) {
    loginLink.textContent = user.role === 'admin' ? 'Админ-панель' : 'Личный кабинет';
    loginLink.href = user.role === 'admin' ? 'admin.html' : 'cabinet.html';
  }

  // Блок уведомлений (Колокольчик) для пользователей
  if (user && user.role === 'user') {
    const nav = document.querySelector('.site-header nav') || document.querySelector('.top-bar nav') || document.querySelector('.top-nav nav');
    
    if (nav) {
      const bell = document.createElement('a');
      bell.href = '#'; 
      bell.id = 'notifBell'; 
      bell.style.cssText = 'position:relative;font-size:1.2rem;text-decoration:none;cursor:pointer;display:flex;align-items:center;'; 
      bell.innerHTML = '🔔';
      
      const badge = document.createElement('span');
      badge.id = 'notifBadge'; 
      badge.style.cssText = 'position:absolute;top:-6px;right:-10px;background:#e63946;color:#fff;border-radius:50%;padding:2px 6px;font-size:10px;font-weight:bold;display:none;line-height:1;'; 
      bell.appendChild(badge);

      const dropdown = document.createElement('div');
      dropdown.id = 'notifDropdown'; 
      // Стили под темную тему
      dropdown.style.cssText = 'display:none;position:fixed;top:80px;right:20px;background:#121216;border:1px solid rgba(255,255,255,.1);box-shadow:0 10px 40px rgba(0,0,0,.8);padding:1rem;width:320px;max-width:90vw;z-index:1000;border-radius:16px;max-height:400px;overflow-y:auto;color:#f0f0f5;font-family:Inter,sans-serif;';

      const updateNotifs = () => {
        const notifs = DB.get('notifications').filter(n => n.userId === user.id);
        const unread = notifs.filter(n => !n.isRead);
        badge.textContent = unread.length;
        badge.style.display = unread.length ? 'block' : 'none';
        
        dropdown.innerHTML = '<h4 style="margin:0 0 10px;font-weight:800;color:#f0f0f5;">Уведомления</h4>' +
          (notifs.length ? notifs.slice().reverse().map(n => `
              <div style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,.07);font-size:.9rem;${n.isRead ? 'color:#86868b;' : 'color:#f0f0f5;font-weight:600;'}">
                ${escapeHTML(n.text)}<br><small style="color:#555;">${new Date(n.createdAt).toLocaleString('ru-RU')}</small>
              </div>`).join('') : '<p style="font-size:.9rem;color:#86868b;">Нет уведомлений</p>');
      };

      bell.onclick = e => {
        e.preventDefault(); e.stopPropagation();
        const open = dropdown.style.display === 'block';
        dropdown.style.display = open ? 'none' : 'block';
        if (!open) {
          const notifs = DB.get('notifications');
          notifs.forEach(n => { if (n.userId === user.id) n.isRead = true; });
          DB.set('notifications', notifs); updateNotifs();
        }
      };
      
      document.addEventListener('click', e => {
        if (!bell.contains(e.target) && !dropdown.contains(e.target)) dropdown.style.display = 'none';
      });
      
      nav.insertBefore(bell, nav.firstChild);
      document.body.appendChild(dropdown);
      updateNotifs();
    }
  }
});