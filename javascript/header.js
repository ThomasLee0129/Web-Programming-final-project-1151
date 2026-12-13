import { getProfile, updateProfile } from './util/userDatabase.js';

const menuItems = [['首頁', 'index.html'], ['單字卡組', 'vocabularyDeck.html'], ['記憶卡學習', 'study.html'], ['遊戲練習', 'quiz.html'], ['個人儀表板', 'dashboard.html']];

function pagePath(file) {
  const isRootPage = document.body.dataset.pageRoot === 'root';
  if (file === 'index.html') return isRootPage ? './index.html' : '../index.html';
  return isRootPage ? `./html/${file}` : `./${file}`;
}

function renderAvatar(element, value, username) {
  element.replaceChildren();
  const source = String(value || '').trim();
  if (/^(https?:|data:image\/)/i.test(source)) {
    const image = document.createElement('img');
    image.src = source;
    image.alt = `${username} 的頭像`;
    image.onerror = () => renderAvatar(element, username?.trim()?.[0] || 'U', username);
    element.append(image);
  } else element.textContent = source || username?.trim()?.[0] || 'U';
}

function buildMenu() {
  const profile = document.querySelector('.profile');
  if (!profile) return;
  profile.href = '#profile-menu';
  profile.setAttribute('aria-haspopup', 'true');
  profile.setAttribute('aria-expanded', 'false');
  const menu = document.createElement('div');
  menu.className = 'profile-menu';
  menu.hidden = true;
  menuItems.forEach(([label, file]) => {
    const link = document.createElement('a'); link.href = pagePath(file); link.textContent = label; menu.append(link);
  });
  const edit = document.createElement('form');
  edit.className = 'profile-editor';
  edit.innerHTML = '<label>名稱<input name="username" maxlength="50" required></label><label>頭像文字或圖片網址<input name="avatar" maxlength="500" placeholder="例如：🌟 或圖片網址"></label><button type="submit">儲存個人資料</button>';
  edit.addEventListener('submit', async event => {
    event.preventDefault();
    const data = new FormData(edit);
    try {
      const saved = await updateProfile({ username: data.get('username'), avatar: data.get('avatar') });
      document.querySelectorAll('.profile .name, #userName').forEach(node => { node.textContent = saved.username; });
      document.querySelectorAll('.profile .avatar, #avatar').forEach(node => renderAvatar(node, saved.avatar, saved.username));
      menu.hidden = false;
    } catch (error) { window.alert(error.message || '個人資料儲存失敗'); }
  });
  menu.append(edit);
  const theme = document.createElement('button');
  theme.type = 'button'; theme.className = 'profile-menu-theme'; theme.textContent = '切換深色／淺色模式';
  theme.addEventListener('click', () => {
    const dark = document.body.classList.toggle('dark_mode'); document.body.classList.toggle('day_mode', !dark);
    localStorage.setItem('wordly-theme', dark ? 'dark' : 'light'); theme.textContent = dark ? '切換淺色模式' : '切換深色模式';
  });
  menu.append(theme); profile.parentElement.append(menu);
  profile.addEventListener('click', event => { event.preventDefault(); menu.hidden = !menu.hidden; profile.setAttribute('aria-expanded', String(!menu.hidden)); });
  document.addEventListener('click', event => { if (!profile.contains(event.target) && !menu.contains(event.target)) { menu.hidden = true; profile.setAttribute('aria-expanded', 'false'); } });
}

async function initHeader() {
  const savedTheme = localStorage.getItem('wordly-theme');
  if (savedTheme) { document.body.classList.toggle('dark_mode', savedTheme === 'dark'); document.body.classList.toggle('day_mode', savedTheme !== 'dark'); }
  buildMenu();
  const profile = await getProfile();
  const editor = document.querySelector('.profile-editor');
  if (editor) { editor.elements.username.value = profile.username; editor.elements.avatar.value = profile.avatar || ''; }
  document.querySelectorAll('.profile .name, #userName').forEach(node => { node.textContent = profile.username; });
  document.querySelectorAll('.profile .avatar, #avatar').forEach(node => renderAvatar(node, profile.avatar, profile.username));
}

window.wordlyProfile = { refresh: initHeader };
initHeader().catch(console.error);
