try {
  const stored = localStorage.getItem('color-scheme');
  document.querySelector('meta[name="color-scheme"]').content =
    stored === 'light' || stored === 'dark' ? stored : 'light dark';
  const params = new URLSearchParams(location.search);
  if (
    !location.hash.startsWith('#p=') &&
    (location.hostname.toLowerCase().startsWith('bp32.') || params.get('mode') === 'synth')
  ) {
    document.documentElement.classList.add('init-synth');
  }
} catch {}
