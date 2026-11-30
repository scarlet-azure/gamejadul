(function renderLayout() {
  // Deteksi kedalaman folder (jika di dalam /games/nama-game/, prefix jadi '../../')
  const isSubPage = window.location.pathname.includes('/games/');
  const root = isSubPage ? '../../' : './';

  // 1. Render Navbar
  const navEl = document.getElementById('app-navbar');
  if (navEl) {
    navEl.innerHTML = `
      <nav class="navbar">
        <div class="nav-container">
          <a href="${root}index.html" class="logo">GameJadul<span>.id</span></a>
          ${
            isSubPage
              ? `<a href="${root}index.html" style="font-size: 0.9rem; color: var(--primary);">← Semua Game</a>`
              : `<span style="font-size: 0.85rem; color: var(--text-muted);">Langsung Main Tanpa Instal</span>`
          }
        </div>
      </nav>
    `;
  }

  // 2. Render Footer
  const footerEl = document.getElementById('app-footer');
  if (footerEl) {
    footerEl.innerHTML = `
      <footer>
        <p>
          © ${new Date().getFullYear()} GameJadul.id. Hak Cipta Dilindungi. |
          <a href="${root}index.html">Beranda</a> |
          <a href="${root}about.html">Tentang Kami</a> |
          <a href="${root}privacy.html">Kebijakan Privasi</a> |
          <a href="${root}terms.html">Ketentuan Layanan</a> |
          <a href="${root}contact.html">Kontak</a>
        </p>
      </footer>
    `;
  }
})();
