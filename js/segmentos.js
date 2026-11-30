const themeBtn = document.getElementById('themeBtn');
const htmlTag = document.documentElement;

const applyTheme = (theme) => {
  htmlTag.setAttribute('data-theme', theme);
  themeBtn.innerHTML = `<i class="ph ph-${theme === 'dark' ? 'sun' : 'moon'}"></i>`;
};

applyTheme(localStorage.getItem('theme') === 'dark' ? 'dark' : 'light');

themeBtn.addEventListener('click', () => {
  const nextTheme = htmlTag.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', nextTheme);
  applyTheme(nextTheme);
});
