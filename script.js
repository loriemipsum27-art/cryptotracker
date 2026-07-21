// ==============================
// Crypto Tracker - FINAL CLEAN
// ==============================

// 1️⃣ Seleção de elementos
const cryptoList = document.querySelector('#cryptoList');
const searchInput = document.querySelector('#searchInput');
const loading = document.querySelector('#loading');
const favoritesBtn = document.querySelector('#favoritesBtn');

// 2️⃣ Estado global
let allCoins = [];
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
let currentView = 'all';

// 3️⃣ Dados mock (offline)
const mockData = [
  {
    id: "bitcoin",
    name: "Bitcoin",
    symbol: "btc",
    current_price: 70000,
    price_change_percentage_24h: 1.2,
    image: "https://assets.coingecko.com/coins/images/1/small/bitcoin.png"
  },

  {
    id: "ethereum",
    name: "Ethereum",
    symbol: "eth",
    current_price: 2000,
    price_change_percentage_24h: -0.5,
    image: "https://assets.coingecko.com/coins/images/279/small/ethereum.png"
  },

  {
    id: "tether",
    name: "Tether",
    symbol: "usdt",
    current_price: 1,
    price_change_percentage_24h: 0.01,
    image: "https://assets.coingecko.com/coins/images/325/small/Tether-logo.png"
  },

  {
    id: "bnb",
    name: "BNB",
    symbol: "bnb",
    current_price: 637,
    price_change_percentage_24h: -1.17,
    image: "https://assets.coingecko.com/coins/images/825/small/bnb.png"
  },
  
  {
    id: "solana",
    name: "Solana",
    symbol: "sol",
    current_price: 91,
    price_change_percentage_24h: 1.6,
    image: "https://assets.coingecko.com/coins/images/4128/small/solana.png"
  }

];

// ==============================
// 4️⃣ Toast Manager
// ==============================
const toastContainer = document.createElement('div');
toastContainer.id = 'toastContainer';
toastContainer.style.position = 'fixed';
toastContainer.style.top = '20px';
toastContainer.style.left = '50%';
toastContainer.style.transform = 'translateX(-50%)';
toastContainer.style.display = 'flex';
toastContainer.style.flexDirection = 'column';
toastContainer.style.gap = '10px';
toastContainer.style.zIndex = '9999';
document.body.appendChild(toastContainer);

function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.textContent = message;
  toast.style.padding = '10px 20px';
  toast.style.borderRadius = '8px';
  toast.style.color = '#fff';
  toast.style.fontWeight = 'bold';
  toast.style.minWidth = '200px';
  toast.style.textAlign = 'center';
  toast.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
  toast.style.opacity = '0';
  toast.style.transform = 'translateY(-20px)';
  toast.style.transition = 'opacity 0.3s, transform 0.3s';

  if (type === 'success') toast.style.background = '#00ff9d';
  else if (type === 'error') toast.style.background = '#ff7f50';
  else if (type === 'offline') toast.style.background = '#ff4d4d';
  else toast.style.background = '#333';

  toastContainer.appendChild(toast);

  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
  });

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-20px)';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ==============================
// 5️⃣ Favoritos (localStorage)
// ==============================

function saveFavorites() {
  localStorage.setItem('favorites', JSON.stringify(favorites));
}

function updateFavoritesButton() {
  favoritesBtn.textContent = `⭐ Favoritos (${favorites.length})`;
}

function setView(view) {
  currentView = view;

  if (view === 'favorites') {
    favoritesBtn.classList.add('active');
  } else {
    favoritesBtn.classList.remove('active');
  }
}

function toggleFavorite(id) {
  const exists = favorites.includes(id);

  if (exists) {
    favorites = favorites.filter(fav => fav !== id);
  } else {
    favorites.push(id);
  }

  saveFavorites();
  updateFavoritesButton();

  if (currentView === 'favorites') {
    const favCoins = allCoins.filter(coin =>
      favorites.includes(coin.id)
    );
    renderCoins(favCoins);
  } else {
    renderCoins(allCoins);
  }
}

function toggleFavoritesView() {
  if (currentView === 'favorites') {
    setView('all');
    renderCoins(allCoins);
  } else {
    setView('favorites');

    const favCoins = allCoins.filter(coin =>
      favorites.includes(coin.id)
    );

    renderCoins(favCoins);
  }
}

// ==============================
// 6️⃣ Fetch (online + fallback)
// ==============================

async function getCrypto() {
  loading.style.display = 'block';

  try {
    const response = await fetch(
      'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&per_page=20'
    );

    const data = await response.json();

    allCoins = data;
    renderCoins(data);

    showToast('📈 Dados atualizados com sucesso!', 'success');

  } catch (error) {
    console.warn("Offline → usando mock");
    showToast('⚠️ Offline - exibindo dados locais', 'offline');

    allCoins = mockData;
    renderCoins(mockData);
  } finally {
    loading.style.display = 'none';
  }
}

// ==============================
// 7️⃣ Renderização
// ==============================

function renderCoins(coins) {
  const sortedCoins = [...coins].sort((a, b) => {
    const aFav = favorites.includes(a.id) ? 1 : 0;
    const bFav = favorites.includes(b.id) ? 1 : 0;
    return bFav - aFav;
  });

  if (sortedCoins.length === 0) {
    cryptoList.innerHTML = `
      <p class="empty-message">Nenhuma moeda encontrada.</p>
    `;
    return;
  }

  cryptoList.innerHTML = sortedCoins.map(createCard).join('');
}

function createCard(coin) {
  const isFav = favorites.includes(coin.id);

  const price = coin.current_price ?? 0;
  const change = coin.price_change_percentage_24h ?? 0;
  const image = coin.image || '';
  const symbol = coin.symbol ? coin.symbol.toUpperCase() : '';

  return `
    <div class="card">
      <div class="coin-info">
        <img src="${image}" class="coin-icon" alt="${coin.name}">
        <span class="coin-name" data-full="${coin.name}">
          <span class="coin-text">${coin.name}</span>
        </span>
      </div>

      

      <span>$${price}</span>

      <span style="color:${getColor(change)}">
        ${change.toFixed(2)}%
      </span>

      <button onclick="toggleFavorite('${coin.id}')">
        ${isFav ? '⭐' : '☆'}
      </button>
    </div>
  `;
}

// ==============================
// 8️⃣ Cor (positivo/negativo)
// ==============================

function getColor(value) {
  return value >= 0
    ? 'var(--color-secondary)'
    : 'var(--color-primary)';
}

// ==============================
// 9️⃣ Busca (nome + símbolo)
// ==============================

let debounceTimeout;

searchInput.addEventListener('input', (e) => {
  clearTimeout(debounceTimeout);

  debounceTimeout = setTimeout(() => {
    const value = e.target.value.toLowerCase().trim();

    setView('all');

    const filtered = allCoins.filter(coin =>
      coin.name.toLowerCase().includes(value) ||
      coin.symbol.toLowerCase().includes(value)
    );

    renderCoins(filtered);
  }, 300);
});

// ==============================
// 🔟 Ordenar
// ==============================

function sortByPrice() {
  setView('all');

  const sorted = [...allCoins].sort(
    (a, b) => (b.current_price ?? 0) - (a.current_price ?? 0)
  );

  renderCoins(sorted);
}

// ==============================
// 🔄 Auto refresh
// ==============================

setInterval(() => {
  getCrypto();
}, 30000);

// ==============================
// 🚀 Init
// ==============================

updateFavoritesButton();
getCrypto();