// Multi-Wallet Balance Dashboard
// Hanya baca (read-only). Tidak pernah meminta atau menyimpan private key / seed phrase.
// Saldo diambil dari RPC publik tiap jaringan, harga dari CoinGecko (API publik, tanpa kunci).

'use strict';

var LS_WALLETS = 'mwbd_wallets_v1';
var LS_SETTINGS = 'mwbd_settings_v1';
var LS_PRICES = 'mwbd_prices_v1';

// Kontrak USDT / USDC yang umum dipakai di tiap jaringan (6 desimal).
var CHAINS = {
  ethereum: {
    name: 'Ethereum', symbol: 'ETH', rpc: 'https://ethereum.publicnode.com',
    priceId: 'ethereum', decimals: 18,
    tokens: [
      { symbol: 'USDT', address: '0xdAC17F958D2ee523a2206206994597C13D831ec7', decimals: 6 },
      { symbol: 'USDC', address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', decimals: 6 }
    ]
  },
  bsc: {
    name: 'BNB Chain', symbol: 'BNB', rpc: 'https://bsc-dataseed.binance.org',
    priceId: 'binancecoin', decimals: 18,
    tokens: [
      { symbol: 'USDT', address: '0x55d398326f99059fF775485246999027B3197955', decimals: 6 },
      { symbol: 'USDC', address: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d', decimals: 6 }
    ]
  },
  polygon: {
    name: 'Polygon', symbol: 'MATIC', rpc: 'https://polygon-bor.publicnode.com',
    priceId: 'matic-network', decimals: 18,
    tokens: [
      { symbol: 'USDT', address: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F', decimals: 6 },
      { symbol: 'USDC', address: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174', decimals: 6 }
    ]
  },
  arbitrum: {
    name: 'Arbitrum', symbol: 'ETH', rpc: 'https://arb1.arbitrum.io/rpc',
    priceId: 'ethereum', decimals: 18,
    tokens: [
      { symbol: 'USDT', address: '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9', decimals: 6 },
      { symbol: 'USDC', address: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831', decimals: 6 }
    ]
  },
  base: {
    name: 'Base', symbol: 'ETH', rpc: 'https://mainnet.base.org',
    priceId: 'ethereum', decimals: 18,
    tokens: [
      { symbol: 'USDC', address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', decimals: 6 },
      { symbol: 'USDT', address: '0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb', decimals: 6 }
    ]
  },
  optimism: {
    name: 'Optimism', symbol: 'ETH', rpc: 'https://mainnet.optimism.io',
    priceId: 'ethereum', decimals: 18,
    tokens: [
      { symbol: 'USDT', address: '0x94b008aA00579c1307B0EF2c499aD98a8ce58e58', decimals: 6 },
      { symbol: 'USDC', address: '0x0b2C639c533813f4Aa9D7837CA62653d097Ff85', decimals: 6 }
    ]
  },
  solana: {
    name: 'Solana', symbol: 'SOL',
    rpcs: ['https://api.mainnet-beta.solana.com', 'https://solana-rpc.publicnode.com'],
    priceId: 'solana', decimals: 9,
    tokens: [
      { symbol: 'USDC', mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v' },
      { symbol: 'USDT', mint: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB' }
    ]
  }
};

var STABLES = { USDT: true, USDC: true };

var state = {
  wallets: loadWallets(),
  balances: {}, // walletId -> { assets: [{symbol, amount, usdValue, change24h}], totalUsd, error, loading }
  prices: loadCachedPrices(), // priceId -> { usd, idr, usd_24h_change }
  pricesStale: false,
  currency: 'USD',
  hidden: false,
  refreshing: false
};

function loadSettings() {
  try {
    var raw = localStorage.getItem(LS_SETTINGS);
    if (!raw) return;
    var s = JSON.parse(raw);
    if (s.currency === 'IDR' || s.currency === 'USD') state.currency = s.currency;
    if (typeof s.hidden === 'boolean') state.hidden = s.hidden;
  } catch (e) { /* abaikan pengaturan rusak */ }
}

function saveSettings() {
  try {
    localStorage.setItem(LS_SETTINGS, JSON.stringify({ currency: state.currency, hidden: state.hidden }));
  } catch (e) { /* abaikan */ }
}

function loadWallets() {
  try {
    var raw = localStorage.getItem(LS_WALLETS);
    if (!raw) return [];
    var list = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    return list.filter(function (w) {
      return w && typeof w.address === 'string' && CHAINS[w.chain];
    });
  } catch (e) {
    return [];
  }
}

function saveWallets() {
  try {
    localStorage.setItem(LS_WALLETS, JSON.stringify(state.wallets));
  } catch (e) { /* abaikan */ }
}

function loadCachedPrices() {
  try {
    var raw = localStorage.getItem(LS_PRICES);
    if (!raw) return {};
    var cached = JSON.parse(raw);
    if (!cached || !cached.data) return {};
    return cached.data;
  } catch (e) {
    return {};
  }
}

function cachePrices(data) {
  try {
    localStorage.setItem(LS_PRICES, JSON.stringify({ ts: Date.now(), data: data }));
  } catch (e) { /* abaikan */ }
}

// ---------- Validasi ----------

function isProbablySeedPhrase(text) {
  var words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length < 12) return false;
  return words.every(function (w) { return /^[a-zA-Z]+$/.test(w); });
}

function isProbablyPrivateKey(text) {
  var t = text.trim();
  return /^(0x)?[0-9a-fA-F]{64}$/.test(t);
}

function isEvmAddress(text) {
  return /^0x[0-9a-fA-F]{40}$/.test(text.trim());
}

function isSolanaAddress(text) {
  return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(text.trim());
}

// Mengembalikan pesan error (string) atau null bila valid.
function validateAddress(chain, address) {
  var text = (address || '').trim();
  if (!text) return 'Alamat wallet wajib diisi.';
  if (isProbablySeedPhrase(text)) {
    return 'Itu terlihat seperti seed phrase (12/24 kata). Jangan pernah memasukkan seed phrase ke aplikasi apa pun — masukkan alamat publik wallet kamu saja.';
  }
  if (isProbablyPrivateKey(text)) {
    return 'Itu terlihat seperti private key. Jangan pernah memasukkan private key ke aplikasi apa pun — masukkan alamat publik wallet kamu saja.';
  }
  if (chain === 'solana') {
    if (isEvmAddress(text)) return 'Alamat itu format Ethereum (0x...), bukan Solana. Pilih jaringan EVM untuk alamat tersebut, atau masukkan alamat Solana.';
    if (!isSolanaAddress(text)) return 'Alamat Solana tidak valid. Alamat Solana berupa 32–44 karakter base58.';
    return null;
  }
  if (!isEvmAddress(text)) {
    if (isSolanaAddress(text)) return 'Alamat itu format Solana, bukan alamat EVM. Pilih jaringan Solana untuk alamat tersebut.';
    return 'Alamat EVM tidak valid. Alamat EVM diawali 0x dan terdiri dari 40 karakter heksadesimal.';
  }
  return null;
}

function isDuplicate(chain, address) {
  var norm = chain === 'solana' ? address.trim() : address.trim().toLowerCase();
  return state.wallets.some(function (w) {
    var existing = w.chain === 'solana' ? w.address : w.address.toLowerCase();
    return w.chain === chain && existing === norm;
  });
}

// ---------- Util ----------

function $(id) { return document.getElementById(id); }

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function truncateAddress(addr) {
  if (addr.length <= 13) return addr;
  return addr.slice(0, 6) + '...' + addr.slice(-4);
}

function fmtCrypto(n) {
  if (n === 0) return '0';
  if (n >= 1000) return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
  if (n >= 1) return n.toLocaleString('en-US', { maximumFractionDigits: 4 });
  return n.toLocaleString('en-US', { maximumFractionDigits: 6 });
}

function fmtFiat(usdValue) {
  if (state.hidden) return '••••••';
  if (state.currency === 'IDR') {
    var rate = (state.prices.ethereum && state.prices.ethereum.idr && state.prices.ethereum.usd)
      ? state.prices.ethereum.idr / state.prices.ethereum.usd
      : 16000;
    var idr = usdValue * rate;
    return 'Rp' + Math.round(idr).toLocaleString('id-ID');
  }
  return '$' + usdValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtPct(n) {
  if (state.hidden) return '••••••';
  var sign = n > 0 ? '+' : '';
  return sign + n.toFixed(2) + '%';
}

// ---------- RPC / harga ----------

function fetchWithTimeout(url, options, ms) {
  var controller = new AbortController();
  var timer = setTimeout(function () { controller.abort(); }, ms || 15000);
  var opts = Object.assign({}, options || {}, { signal: controller.signal });
  return fetch(url, opts).finally(function () { clearTimeout(timer); });
}

function rpcCall(url, method, params) {
  return fetchWithTimeout(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: method, params: params })
  }).then(function (res) {
    if (!res.ok) throw new Error('RPC HTTP ' + res.status);
    return res.json();
  }).then(function (json) {
    if (json.error) throw new Error(json.error.message || 'RPC error');
    return json.result;
  });
}

// RPC utama Solana sering membatasi akses dari browser, jadi coba
// beberapa endpoint berurutan sampai ada yang menjawab.
function rpcCallSolana(method, params) {
  var urls = CHAINS.solana.rpcs.slice();
  var attempt = function (i) {
    return rpcCall(urls[i], method, params).catch(function (err) {
      if (i + 1 < urls.length) return attempt(i + 1);
      throw err;
    });
  };
  return attempt(0);
}

function hexToAmount(hex, decimals) {
  if (!hex) return 0;
  try {
    var value = BigInt(hex);
    return Number(value) / Math.pow(10, decimals);
  } catch (e) {
    return 0;
  }
}

function fetchEvmWallet(wallet) {
  var chain = CHAINS[wallet.chain];
  var jobs = [];
  jobs.push(rpcCall(chain.rpc, 'eth_getBalance', [wallet.address, 'latest'])
    .then(function (hex) { return { symbol: chain.symbol, amount: hexToAmount(hex, chain.decimals) }; }));
  chain.tokens.forEach(function (token) {
    var data = '0x70a08231' + wallet.address.slice(2).toLowerCase().padStart(64, '0');
    jobs.push(rpcCall(chain.rpc, 'eth_call', [{ to: token.address, data: data }, 'latest'])
      .then(function (hex) { return { symbol: token.symbol, amount: hexToAmount(hex, token.decimals) }; }));
  });
  return Promise.allSettled(jobs).then(function (results) {
    var assets = [];
    var failed = 0;
    results.forEach(function (r) {
      if (r.status === 'fulfilled' && r.value.amount > 0) assets.push(r.value);
      else if (r.status === 'rejected') failed += 1;
    });
    if (assets.length === 0 && failed === results.length) {
      throw new Error('Tidak bisa terhubung ke RPC ' + chain.name + '. Coba lagi nanti.');
    }
    return assets;
  });
}

function fetchSolanaWallet(wallet) {
  var chain = CHAINS.solana;
  var balanceJob = rpcCallSolana('getBalance', [wallet.address])
    .then(function (res) { return { symbol: 'SOL', amount: (res.value || 0) / 1e9 }; });
  var tokenJob = rpcCallSolana('getTokenAccountsByOwner', [
    wallet.address,
    { programId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA' },
    { encoding: 'jsonParsed' }
  ]).then(function (res) {
    var out = [];
    (res.value || []).forEach(function (acc) {
      var info = acc.account && acc.account.data && acc.account.data.parsed && acc.account.data.parsed.info;
      if (!info) return;
      var mint = info.mint;
      var token = chain.tokens.find(function (t) { return t.mint === mint; });
      if (!token) return;
      var uiAmount = info.tokenAmount && info.tokenAmount.uiAmount;
      if (uiAmount > 0) out.push({ symbol: token.symbol, amount: uiAmount });
    });
    return out;
  });
  return Promise.allSettled([balanceJob, tokenJob]).then(function (results) {
    var assets = [];
    var failed = 0;
    results.forEach(function (r) {
      if (r.status === 'fulfilled') {
        var v = r.value;
        if (Array.isArray(v)) assets = assets.concat(v.filter(function (a) { return a.amount > 0; }));
        else if (v.amount > 0) assets.push(v);
      } else failed += 1;
    });
    if (assets.length === 0 && failed === results.length) {
      throw new Error('Tidak bisa terhubung ke RPC Solana. Coba lagi nanti.');
    }
    return assets;
  });
}

function fetchPrices() {
  var ids = ['ethereum', 'binancecoin', 'matic-network', 'solana'].join(',');
  var url = 'https://api.coingecko.com/api/v3/simple/price?ids=' + ids +
    '&vs_currencies=usd,idr&include_24hr_change=true';
  return fetchWithTimeout(url, {}, 15000).then(function (res) {
    if (!res.ok) throw new Error('CoinGecko HTTP ' + res.status);
    return res.json();
  }).then(function (json) {
    var out = {};
    Object.keys(json).forEach(function (id) {
      out[id] = {
        usd: json[id].usd,
        idr: json[id].idr,
        usd_24h_change: json[id].usd_24h_change || 0
      };
    });
    state.prices = out;
    state.pricesStale = false;
    cachePrices(out);
    return out;
  }).catch(function (err) {
    if (Object.keys(state.prices).length > 0) {
      state.pricesStale = true; // pakai harga terakhir yang tersimpan
      return state.prices;
    }
    throw err;
  });
}

// ---------- Muat saldo ----------

function priceFor(chain, symbol) {
  if (STABLES[symbol]) return { usd: 1, change24h: 0 };
  var p = state.prices[CHAINS[chain].priceId];
  if (!p) return { usd: 0, change24h: 0 };
  return { usd: p.usd || 0, change24h: p.usd_24h_change || 0 };
}

function refreshAll() {
  if (state.refreshing) return;
  state.refreshing = true;
  var btn = $('btnRefresh');
  btn.disabled = true;
  btn.textContent = 'Memuat...';

  state.wallets.forEach(function (w) {
    state.balances[w.id] = { loading: true, assets: [], totalUsd: 0, error: null };
  });
  render();

  fetchPrices().then(function () {
    var jobs = state.wallets.map(function (wallet) {
      var fetcher = wallet.chain === 'solana' ? fetchSolanaWallet : fetchEvmWallet;
      return fetcher(wallet).then(function (assets) {
        var enriched = assets.map(function (a) {
          var p = priceFor(wallet.chain, a.symbol);
          return {
            symbol: a.symbol,
            amount: a.amount,
            usdValue: a.amount * p.usd,
            change24h: p.change24h
          };
        });
        var total = enriched.reduce(function (s, a) { return s + a.usdValue; }, 0);
        state.balances[wallet.id] = { loading: false, assets: enriched, totalUsd: total, error: null };
      }).catch(function (err) {
        state.balances[wallet.id] = {
          loading: false, assets: [], totalUsd: 0,
          error: (err && err.message) || 'Gagal memuat saldo.'
        };
      });
    });
    return Promise.all(jobs);
  }).catch(function () {
    state.wallets.forEach(function (w) {
      if (!state.balances[w.id] || state.balances[w.id].loading) {
        state.balances[w.id] = { loading: false, assets: [], totalUsd: 0, error: 'Gagal memuat harga. Periksa koneksi internet, lalu coba lagi.' };
      }
    });
  }).finally(function () {
    state.refreshing = false;
    btn.disabled = false;
    btn.textContent = 'Muat Ulang';
    render();
  });
}

// ---------- Render ----------

function totals() {
  var totalUsd = 0;
  var weightedChange = 0;
  var symbols = {};
  state.wallets.forEach(function (w) {
    var b = state.balances[w.id];
    if (!b || b.loading || b.error) return;
    totalUsd += b.totalUsd;
    b.assets.forEach(function (a) {
      weightedChange += a.usdValue * (a.change24h || 0);
      if (!symbols[a.symbol]) symbols[a.symbol] = 0;
      symbols[a.symbol] += a.usdValue;
    });
  });
  var change24h = totalUsd > 0 ? weightedChange / totalUsd : null;
  return { totalUsd: totalUsd, change24h: change24h, symbols: symbols };
}

function renderSummary() {
  var t = totals();
  var hasAny = state.wallets.length > 0;
  var anyLoaded = state.wallets.some(function (w) {
    var b = state.balances[w.id];
    return b && !b.loading && !b.error;
  });

  if (!hasAny) {
    $('statTotal').textContent = '—';
    $('statTotalSub').textContent = 'Tambahkan wallet untuk mulai';
    $('statChange').textContent = '—';
    $('statAssets').textContent = '0';
    $('statWallets').textContent = '0';
    $('statWalletsSub').textContent = 'belum ada wallet';
  } else {
    $('statWallets').textContent = String(state.wallets.length);
    $('statWalletsSub').textContent = state.wallets.length === 1 ? '1 wallet terpantau' : state.wallets.length + ' wallet terpantau';
    if (!anyLoaded) {
      $('statTotal').textContent = 'Memuat...';
      $('statTotalSub').textContent = 'mengambil saldo dari jaringan';
    } else {
      $('statTotal').textContent = fmtFiat(t.totalUsd);
      $('statTotalSub').textContent = state.currency === 'IDR'
        ? 'total nilai dalam Rupiah'
        : 'total nilai dalam Dolar AS';
    }
    if (t.change24h === null) {
      $('statChange').textContent = '—';
      $('statChange').className = 'stat-value';
    } else {
      $('statChange').textContent = fmtPct(t.change24h);
      $('statChange').className = 'stat-value ' + (t.change24h >= 0 ? 'positive' : 'negative');
    }
    $('statAssets').textContent = String(Object.keys(t.symbols).length);
  }

  var note = $('priceNote');
  if (state.pricesStale) {
    note.hidden = false;
    note.textContent = 'Harga memakai data terakhir yang tersimpan (gagal memuat harga terbaru dari CoinGecko).';
  } else {
    note.hidden = true;
  }
}

function renderAllocation() {
  var t = totals();
  var list = $('allocationList');
  var empty = $('allocationEmpty');
  var entries = Object.keys(t.symbols)
    .map(function (s) { return { symbol: s, value: t.symbols[s] }; })
    .filter(function (e) { return e.value > 0; })
    .sort(function (a, b) { return b.value - a.value; });
  if (entries.length === 0) {
    list.innerHTML = '';
    empty.hidden = false;
    return;
  }
  empty.hidden = true;
  list.innerHTML = entries.map(function (e) {
    var pct = t.totalUsd > 0 ? (e.value / t.totalUsd) * 100 : 0;
    return '<div class="allocation-row">' +
      '<span><strong>' + escapeHtml(e.symbol) + '</strong> ' + pct.toFixed(1) + '%</span>' +
      '<span class="allocation-bar-track"><span class="allocation-bar" style="width:' + Math.max(pct, 1).toFixed(1) + '%"></span></span>' +
      '<span class="allocation-value">' + escapeHtml(fmtFiat(e.value)) + '</span>' +
      '</div>';
  }).join('');
}

function renderWallets() {
  var list = $('walletList');
  $('emptyState').hidden = state.wallets.length > 0;
  if (state.wallets.length === 0) {
    list.innerHTML = '';
    return;
  }
  list.innerHTML = state.wallets.map(function (w) {
    var chain = CHAINS[w.chain];
    var b = state.balances[w.id] || { loading: false, assets: [], totalUsd: 0, error: null };
    var rows = '';
    if (b.loading) {
      rows = '<p class="wallet-status">Memuat saldo...</p>';
    } else if (b.error) {
      rows = '<p class="wallet-status error">' + escapeHtml(b.error) + '</p>';
    } else if (b.assets.length === 0) {
      rows = '<p class="wallet-status">Saldo 0 untuk aset yang dipantau (native, USDT, USDC).</p>';
    } else {
      rows = '<table class="balance-table"><tbody>' + b.assets.map(function (a) {
        return '<tr><td>' + escapeHtml(a.symbol) + ' — ' + escapeHtml(state.hidden ? '••••••' : fmtCrypto(a.amount)) + '</td>' +
          '<td>' + escapeHtml(fmtFiat(a.usdValue)) + '</td></tr>';
      }).join('') + '</tbody></table>';
    }
    var totalLine = (!b.loading && !b.error)
      ? '<p class="wallet-total">Total: ' + escapeHtml(fmtFiat(b.totalUsd)) + '</p>'
      : '';
    return '<article class="wallet-card" data-id="' + escapeHtml(w.id) + '">' +
      '<div class="wallet-head">' +
      '<span class="wallet-label">' + escapeHtml(w.label) + '</span>' +
      '<span class="chain-badge">' + escapeHtml(chain.name) + '</span>' +
      '</div>' +
      '<p class="wallet-address"><span>' + escapeHtml(truncateAddress(w.address)) + '</span>' +
      '<button type="button" class="link-btn" data-copy="' + escapeHtml(w.address) + '">Salin</button></p>' +
      rows + totalLine +
      '<div class="wallet-foot">' +
      '<span class="wallet-status">' + escapeHtml(chain.name) + ' &middot; ' + escapeHtml(chain.symbol) + ' + USDT/USDC</span>' +
      '<button type="button" class="btn btn-danger" data-delete="' + escapeHtml(w.id) + '">Hapus</button>' +
      '</div>' +
      '</article>';
  }).join('');
}

function render() {
  $('btnUsd').classList.toggle('active', state.currency === 'USD');
  $('btnIdr').classList.toggle('active', state.currency === 'IDR');
  $('btnToggleHide').textContent = state.hidden ? 'Tampilkan Saldo' : 'Sembunyikan Saldo';
  renderSummary();
  renderAllocation();
  renderWallets();
}

// ---------- Aksi ----------

function showFormError(msg) {
  var el = $('formError');
  if (!msg) {
    el.hidden = true;
    el.textContent = '';
    return;
  }
  el.hidden = false;
  el.textContent = msg;
}

function addWallet(label, chain, address) {
  var err = validateAddress(chain, address);
  if (err) {
    showFormError(err);
    return false;
  }
  if (isDuplicate(chain, address)) {
    showFormError('Alamat ini sudah ada di daftar untuk jaringan ' + CHAINS[chain].name + '.');
    return false;
  }
  var wallet = {
    id: 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    label: label.trim() || CHAINS[chain].name + ' Wallet',
    chain: chain,
    address: address.trim()
  };
  state.wallets.push(wallet);
  saveWallets();
  showFormError(null);
  $('addWalletForm').reset();
  render();
  refreshAll();
  return true;
}

function deleteWallet(id) {
  var wallet = state.wallets.find(function (w) { return w.id === id; });
  if (!wallet) return;
  if (!window.confirm('Hapus wallet "' + wallet.label + '" (' + truncateAddress(wallet.address) + ') dari dashboard?')) return;
  state.wallets = state.wallets.filter(function (w) { return w.id !== id; });
  delete state.balances[id];
  saveWallets();
  render();
}

function copyAddress(address, btn) {
  function done() {
    btn.textContent = 'Disalin!';
    setTimeout(function () { btn.textContent = 'Salin'; }, 1500);
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(address).then(done, function () { fallbackCopy(address); done(); });
  } else {
    fallbackCopy(address);
    done();
  }
}

function fallbackCopy(text) {
  var ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch (e) { /* abaikan */ }
  document.body.removeChild(ta);
}

// ---------- Init ----------

loadSettings();

$('addWalletForm').addEventListener('submit', function (e) {
  e.preventDefault();
  addWallet($('inputLabel').value, $('inputChain').value, $('inputAddress').value);
});

$('btnUsd').addEventListener('click', function () {
  state.currency = 'USD';
  saveSettings();
  render();
});

$('btnIdr').addEventListener('click', function () {
  state.currency = 'IDR';
  saveSettings();
  render();
});

$('btnToggleHide').addEventListener('click', function () {
  state.hidden = !state.hidden;
  saveSettings();
  render();
});

$('btnRefresh').addEventListener('click', refreshAll);

$('walletList').addEventListener('click', function (e) {
  var target = e.target;
  var copyAddr = target.getAttribute && target.getAttribute('data-copy');
  if (copyAddr) {
    copyAddress(copyAddr, target);
    return;
  }
  var delId = target.getAttribute && target.getAttribute('data-delete');
  if (delId) deleteWallet(delId);
});

render();
if (state.wallets.length > 0) refreshAll();
