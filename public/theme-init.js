const theme = window.localStorage.getItem('burn-theme');

if (theme === 'dark') {
  document.documentElement.classList.add('dark');
  document.documentElement.style.colorScheme = 'dark';
}
