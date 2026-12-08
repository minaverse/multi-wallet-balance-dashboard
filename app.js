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

// 40 koin teratas per jaringan (berdasarkan kapitalisasi pasar CoinGecko,
// diverifikasi 2026-12-07). Hanya koin di daftar ini yang ditampilkan, dan hanya
// yang punya harga di CoinGecko. a = alamat kontrak/mint, id = id CoinGecko, s = simbol.
var TOP_TOKENS = {"ethereum":[{"a":"0xdac17f958d2ee523a2206206994597c13d831ec7","id":"tether","s":"USDT"},{"a":"0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48","id":"usd-coin","s":"USDC"},{"a":"0xb8c77482e45f1f44de1745f52c74426c631bdd52","id":"binancecoin","s":"BNB"},{"a":"0x2af5d2ad76741191d15dfe7bf6ac92d4bd912ca3","id":"leo-token","s":"LEO"},{"a":"0xdc035d45d973e3ec169d2276ddab16f1e407384f","id":"usds","s":"USDS"},{"a":"0x925206b8a707096ed26ae47c84747fe0bb734f59","id":"whitebit","s":"WBT"},{"a":"0x514910771af9ca656af840dff83e8264ecf986ca","id":"chainlink","s":"LINK"},{"a":"0x4c9edd5852cd905f086c759e8383e09bff1e68b3","id":"ethena-usde","s":"USDE"},{"a":"0x6b175474e89094c44da98b954eedeac495271d0f","id":"dai","s":"DAI"},{"a":"0x68749665ff8d2d112fa859aa293f07a622782f38","id":"tether-gold","s":"XAUT"},{"a":"0x8292bb45bf1ee4d140127049757c2e0ff06317ed","id":"ripple-usd","s":"RLUSD"},{"a":"0xe343167631d89b6ffc58b88d6b7fb0228795491d","id":"global-dollar","s":"USDG"},{"a":"0x1f9840a85d5af5bf1d1762f925bdaddc4201f984","id":"uniswap","s":"UNI"},{"a":"0x96f6ef951840721adbf46ac996b59e0235cb985c","id":"ondo-us-dollar-yield","s":"USDY"},{"a":"0x6c3ea9036406852006290770bedfcaba0e23a0e8","id":"paypal-usd","s":"PYUSD"},{"a":"0x582d872a1b094fc48f5de31d3b73f2d9be47def1","id":"the-open-network","s":"GRAM"},{"a":"0x136471a34f6ef19fe571effc1ca711fdb8e49f2b","id":"hashnote-usyc","s":"USYC"},{"a":"0x0990b149e915cb08e2143a5c6f669c907eddc8b0","id":"spiko-amundi-overnight-swap-fund-eur","s":"EURSAFO"},{"a":"0x8d0d000ee44948fc98c9b98a4fa4921476f08b0d","id":"usd1-wlfi","s":"USD1"},{"a":"0x95ad61b0a150d79219dcf64e1e6cc01f0b64c4ce","id":"shiba-inu","s":"SHIB"},{"a":"0xa0b73e1ff0b80914ab6fe0444e65848c4c34450b","id":"crypto-com-chain","s":"CRO"},{"a":"0x4a220e6096b25eadb88358cb44068a3248254675","id":"quant-network","s":"QNT"},{"a":"0x45804880de22913dafe09f4980848ece6ecbaf78","id":"pax-gold","s":"PAXG"},{"a":"0x7712c34205737192402172409a8f7ccef8aa2aec","id":"blackrock-usd-institutional-digital-liquidity-fund","s":"BUIDL"},{"a":"0xce24439f2d9c6a2289f741120fe202248b666666","id":"united-stables","s":"U"},{"a":"0x75231f58b43240c9718dd58b4967c5114342a86c","id":"okb","s":"OKB"},{"a":"0x6982508145454ce325ddbe47a25d4ec3d2311933","id":"pepe","s":"PEPE"},{"a":"0x9f6f3991d525015a6f8caf062c83b62fd3ac4436","id":"open-usd","s":"OUSD"},{"a":"0xfa2b947eec368f42195f24f36d2af29f7c24cec2","id":"falcon-finance","s":"USDF"},{"a":"0x3a63de3572c69a1307ff08394f3ee7702c16d25d","id":"bitway","s":"BTW"},{"a":"0x4f8e5de400de08b164e7421b3ee387f461becd1a","id":"usdd","s":"USDD"},{"a":"0x7fc66500c84a76ad7e9c93437bfc5ac33e2ddae9","id":"aave","s":"AAVE"},{"a":"0x0e63b9c287e32a05e6b9ab8ee8df88a2760225a9","id":"pieverse","s":"PIEVERSE"},{"a":"0x57e114b691db790c35207b2e685d4a43181e6061","id":"ethena","s":"ENA"},{"a":"0x61ec85ab89377db65762e234c946b5c25a56e99e","id":"htx-dao","s":"HTX"},{"a":"0xfaba6f8e4a5e8ab82f62fe7c39859fa577269be3","id":"ondo-finance","s":"ONDO"},{"a":"0x56072c95faa701256059aa122697b133aded9279","id":"sky","s":"SKY"},{"a":"0x4cf5920df52f5b1f246e2e38e1786ae1cf03ecf5","id":"usdgo","s":"USDGO"},{"a":"0x3c3a81e81dc49a522a592e7622a7e711c06bf354","id":"mantle","s":"MNT"},{"a":"0x54d2252757e1672eead234d27b1270728ff90581","id":"bitget-token","s":"BGB"},{"a":"0x00f3c42833c3170159af4e92dbb451fb3f708917","id":"internet-computer","s":"ICP"},{"a":"0x58d97b57bb95320f9a05dc918aef65434969c2b2","id":"morpho","s":"MORPHO"},{"a":"0x43415eb6ff9db7e26a15b704e7a3edce97d31c4e","id":"superstate-short-duration-us-government-securities-fund-ustb","s":"USTB"},{"a":"0x163f8c2467924be0ae7b5347228cabf260318753","id":"worldcoin-wld","s":"WLD"},{"a":"0x40d16fc0246ad3160ccc09b8d0d3a2cd28ae6c2f","id":"gho","s":"GHO"},{"a":"0xb50721bcf8d664c30412cfbc6cf7a15145234ad1","id":"arbitrum","s":"ARB"},{"a":"0xe66747a101bff2dba3697199dcce5b743b454759","id":"gatechain-token","s":"GT"},{"a":"0x455e53cbb86018ac2b8092fdcd39d8444affc3f6","id":"polygon-ecosystem-token","s":"POL"},{"a":"0x5a0f93d040de44e78f251b03c43be9cf317dcf64","id":"janus-henderson-anemoy-aaa-clo-fund","s":"JAAA"},{"a":"0x6de037ef9ad2725eb40118bb1702ebb27e4aeb24","id":"render-token","s":"RENDER"},{"a":"0xae7ab96520de3a18e5e111b5eaab095312d7fe84","id":"staked-ether","s":"STETH"},{"a":"0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2","id":"weth","s":"WETH"}],"bsc":[{"a":"0xf8a0bf9cf54bb92f17374d9e9a321e6a111a51bd","id":"chainlink","s":"LINK"},{"a":"0x5d3a1ff2b6bab83b63cd9ad0787074081a52ef34","id":"ethena-usde","s":"USDE"},{"a":"0x06e8bde95be4ce5cb1134bd47ad18a79ffb35822","id":"uniswap","s":"UNI"},{"a":"0x608593d17a2decbbc4399e4185be4922f97ed32e","id":"ondo-us-dollar-yield","s":"USDY"},{"a":"0x76a797a59ba2c17726896976b7b3747bfd1d220f","id":"the-open-network","s":"GRAM"},{"a":"0x8d0fa28f221eb5735bc71d3a0da67ee5bc821311","id":"hashnote-usyc","s":"USYC"},{"a":"0x8d0d000ee44948fc98c9b98a4fa4921476f08b0d","id":"usd1-wlfi","s":"USD1"},{"a":"0x2d5bdc96d9c8aabbdb38c9a27398513e7e5ef84f","id":"blackrock-usd-institutional-digital-liquidity-fund","s":"BUIDL"},{"a":"0xce24439f2d9c6a2289f741120fe202248b666666","id":"united-stables","s":"U"},{"a":"0x25d887ce7a35172c62febfd67a1856f20faebb00","id":"pepe","s":"PEPE"},{"a":"0xb3b02e4a9fb2bd28cc2ff97b0ab3f6b3ec1ee9d2","id":"falcon-finance","s":"USDF"},{"a":"0x444045b0ee1ee319a660a5e3d604ca0ffa35acaa","id":"bitway","s":"BTW"},{"a":"0x22b1458e780f8fa71e2f84502cee8b5a3cc731fa","id":"memecore","s":"M"},{"a":"0x45e51bc23d592eb2dba86da3985299f7895d66ba","id":"usdd","s":"USDD"},{"a":"0xfb6115445bff7b52feb98650c87f44907e58f802","id":"aave","s":"AAVE"},{"a":"0x0e63b9c287e32a05e6b9ab8ee8df88a2760225a9","id":"pieverse","s":"PIEVERSE"},{"a":"0x61ec85ab89377db65762e234c946b5c25a56e99e","id":"htx-dao","s":"HTX"},{"a":"0x000ae314e2a2172a039b26378814c252734f556a","id":"aster-2","s":"ASTER"},{"a":"0xfe930c2d63aed9b82fc4dbc801920dd2c1a3224f","id":"midnight-3","s":"NIGHT"},{"a":"0x58f93d6b1ef2f44ec379cb975657c132cbed3b6b","id":"janus-henderson-anemoy-aaa-clo-fund","s":"JAAA"},{"a":"0x0eb3a705fc54725037cc9e008bdede697f62f335","id":"cosmos","s":"ATOM"},{"a":"0x9d10a1ec41fe7878429bb457e31f9b050d38c633","id":"beldex","s":"BDX"},{"a":"0x758a3e0b1f842c9306b783f8a4078c6c8c03a270","id":"usual-usd","s":"USD0"},{"a":"0xa2b726b1145a4773f68593cf171187d8ebe4d495","id":"injective-protocol","s":"INJ"},{"a":"0x40af3827f39d0eacbf4a168f8d4ee67c121d11c9","id":"true-usd","s":"TUSD"},{"a":"0x924fa68a0fc644485b8df8abfa0a41c2e7744444","id":"bianrensheng","s":"\u5e01\u5b89\u4eba\u751f"},{"a":"0x6985884c4392d348587b19cb9eaaf157f13271cd","id":"layerzero","s":"ZRO"},{"a":"0x0e09fabb73bd3ade0a17ecc321fd13a19e81ce82","id":"pancakeswap-token","s":"CAKE"},{"a":"0xba9425ec55ee0e72216d18e0ad8bbba2553bfb60","id":"re-protocol-reusd","s":"REUSD"},{"a":"0x011ebe7d75e2c9d1e0bd0be0bef5c36f0a90075f","id":"stable-2","s":"STABLE"},{"a":"0x352cb5e19b12fc216548a2677bd0fce83bae434b","id":"bittorrent","s":"BTT"},{"a":"0xc5f0f7b66764f6ec8c8dff7ba683102295e16409","id":"first-digital-usd","s":"FDUSD"},{"a":"0x6b3788fd6604bbf03c5378d24e57bb334baad4af","id":"apxusd","s":"APXUSD"},{"a":"0x904567252d8f48555b7447c67dca23f0372e16be","id":"kite-2","s":"KITE"},{"a":"0x90c97f71e18723b0cf0dfa30ee176ab653e89f40","id":"frax","s":"FRAX"},{"a":"0x6418c0dd099a9fda397c766304cdd918233e8847","id":"pudgy-penguins","s":"PENGU"},{"a":"0x031b41e504677879370e9dbcf937283a8691fa7f","id":"fetch-ai","s":"FET"},{"a":"0x40b8129b786d766267a7a118cf8c07e31cdb6fde","id":"unibase","s":"UB"},{"a":"0x47474747477b199288bf72a1d702f7fe0fb1deea","id":"world-liberty-financial","s":"WLFI"},{"a":"0x62d0a8458ed7719fdaf978fe5929c6d342b0bfce","id":"beam-2","s":"BEAM"},{"a":"0xac23b90a79504865d52b49b327328411a23d4db2","id":"falcon-finance-ff","s":"FF"},{"a":"0xa697e272a73744b343528c3bc4702f2565b2f422","id":"bonk","s":"BONK"},{"a":"0xb3ed0a426155b79b898849803e3b36552f7ed507","id":"pendle","s":"PENDLE"},{"a":"0x20ee7b720f4e4c4ffcb00c4065cdae55271aecca","id":"apenft","s":"NFT"},{"a":"0xe6df05ce8c8301223373cf5b969afcb1498c5528","id":"bnb48-club-token","s":"KOGE"},{"a":"0x02fca66c1d1afb4e2a7884261eb00f63598a7436","id":"nvidia-bstocks","s":"NVDAB"},{"a":"0x00000000efe302beaa2b3e6e1b18d08d69a9012a","id":"agora-dollar","s":"AUSD"},{"a":"0xb9e1fd5a02d3a33b25a14d661414e6ed6954a721","id":"soon-2","s":"SOON"},{"a":"0xfb5b838b6cfeedc2873ab27866079ac55363d37e","id":"floki","s":"FLOKI"},{"a":"0x500a02a20b0b0a3f3efccfc0559543f5743bd1c4","id":"o1-exchange","s":"O"},{"a":"0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c","id":"wbnb","s":"WBNB"}],"polygon":[{"a":"0x3c499c542cef5e3811e1192ce70d8cc03d5c3359","id":"usd-coin","s":"USDC"},{"a":"0x53e0bca35ec356bd5dddfebbd1fc0fd03fabad39","id":"chainlink","s":"LINK"},{"a":"0x06e8bde95be4ce5cb1134bd47ad18a79ffb35822","id":"uniswap","s":"UNI"},{"a":"0x99af3eea856556646c98c8b9b2548fe815240750","id":"paypal-usd","s":"PYUSD"},{"a":"0x272ea767712cc4839f4a27ee35eb73116158c8a2","id":"spiko-amundi-overnight-swap-fund-eur","s":"EURSAFO"},{"a":"0x2893ef551b6dd69f661ac00f11d93e5dc5dc0e99","id":"blackrock-usd-institutional-digital-liquidity-fund","s":"BUIDL"},{"a":"0xd6df932a45c0f255f85145f286ea0b292b21c90b","id":"aave","s":"AAVE"},{"a":"0x0000000000000000000000000000000000001010","id":"polygon-ecosystem-token","s":"POL"},{"a":"0x41b3966b4ff7b427969ddf5da3627d6aeae9a48e","id":"nexo","s":"NEXO"},{"a":"0xa0769f7a8fc65e47de93797b4e21c073c117fc80","id":"eutbl","s":"EUTBL"},{"a":"0x6985884c4392d348587b19cb9eaaf157f13271cd","id":"layerzero","s":"ZRO"},{"a":"0xba11c5effa33c4d6f8f593cfa394241cfe925811","id":"ousg","s":"OUSG"},{"a":"0xa3f751662e282e83ec3cbc387d225ca56dd63d3a","id":"ape-and-pepe","s":"APEPE"},{"a":"0x6f64f47f95cf656f21b40e14798f6b49f80b3dc5","id":"safo","s":"SAFO"},{"a":"0x45c32fa6df82ead1e2ef74d17b76547eddfaff89","id":"frax","s":"FRAX"},{"a":"0x172370d5cd63279efa6d502dab29171933a610af","id":"curve-dao-token","s":"CRV"},{"a":"0xe4880249745eac5f1ed9d8f7df844792d560e750","id":"spiko-us-t-bills-money-market-fund","s":"USTBL"},{"a":"0xe5b49820e5a1063f6f4ddf851327b5e8b2301048","id":"bonk","s":"BONK"},{"a":"0xc3c7d422809852031b44ab29eec9f1eff2a58756","id":"lido-dao","s":"LDO"},{"a":"0x5fe2b58c013d7601147dcdd68c143a77499f5531","id":"the-graph","s":"GRT"},{"a":"0x00000000efe302beaa2b3e6e1b18d08d69a9012a","id":"agora-dollar","s":"AUSD"},{"a":"0xac0f66379a6d7801d7726d5a943356a172549adb","id":"geodnet","s":"GEOD"},{"a":"0xc4ce1d6f5d98d65ee25cf85e9f2e9dcfee6cb5d6","id":"crvusd","s":"CRVUSD"},{"a":"0x8505b9d2254a7ae468c0e9dd10ccea3a837aef5c","id":"compound-governance-token","s":"COMP"},{"a":"0xa1c57f48f0deb89f569dfbe6e2b7f46d33606fd4","id":"decentraland","s":"MANA"},{"a":"0x3cef98bb43d732e2f285ee605a8158cde967d219","id":"basic-attention-token","s":"BAT"},{"a":"0xbd4dfc058eb95b8de5ceaf39966a1a70f5556f78","id":"allunity-chf","s":"CHFAU"},{"a":"0xf50d05a1402d0adafa880d36050736f9f6ee7dee","id":"instadapp","s":"FLUID"},{"a":"0x80eede496655fb9047dd39d9f418d5483ed600df","id":"frax-usd","s":"FRXUSD"},{"a":"0x0d500b1d8e8ef31e21c99d1db9a6444d3adf1270","id":"wmatic","s":"WPOL"}],"arbitrum":[{"a":"0xaf88d065e77c8cc2239327c5edb3a432268e5831","id":"usd-coin","s":"USDC"},{"a":"0x6491c05a82219b8d1479057361ff1654749b876b","id":"usds","s":"USDS"},{"a":"0xf97f4df75117a78c1a5a0dbb814af92458539fb4","id":"chainlink","s":"LINK"},{"a":"0x5d3a1ff2b6bab83b63cd9ad0787074081a52ef34","id":"ethena-usde","s":"USDE"},{"a":"0x004b506865409877c9fa29bfb1eba929984b9bbc","id":"global-dollar","s":"USDG"},{"a":"0xfa7f8980b0f1e64a2062791cc3b0871572f1f7f0","id":"uniswap","s":"UNI"},{"a":"0x35e050d3c0ec2d29d269a8ecea763a183bdf9a9d","id":"ondo-us-dollar-yield","s":"USDY"},{"a":"0x46850ad61c2b7d64d08c9c754f45254596696984","id":"paypal-usd","s":"PYUSD"},{"a":"0x1412632f2b89e87bfa20c1318a43ced25f1d7b76","id":"spiko-amundi-overnight-swap-fund-eur","s":"EURSAFO"},{"a":"0xa6525ae43edcd03dc08e775774dcabd3bb925872","id":"blackrock-usd-institutional-digital-liquidity-fund","s":"BUIDL"},{"a":"0x25d887ce7a35172c62febfd67a1856f20faebb00","id":"pepe","s":"PEPE"},{"a":"0x25118290e6a5f4139381d072181157035864099d","id":"rain","s":"RAIN"},{"a":"0xba5ddd1f9d7f570dc94a51479a000e3bce967196","id":"aave","s":"AAVE"},{"a":"0x58538e6a46e07434d7e7375bc268d3cb839c0133","id":"ethena","s":"ENA"},{"a":"0x40bd670a58238e6e230c430bbb5ce6ec0d40df48","id":"morpho","s":"MORPHO"},{"a":"0x7dff72693f6a4149b17e7c6314655f6a9f7c8b33","id":"gho","s":"GHO"},{"a":"0x912ce59144191c1204e64559fe8253a0e49e6548","id":"arbitrum","s":"ARB"},{"a":"0x35f1c5cb7fb977e669fd244c567da99d8a3a6850","id":"usual-usd","s":"USD0"},{"a":"0xcbeb19549054cc0a6257a77736fc78c367216ce7","id":"eutbl","s":"EUTBL"},{"a":"0x6985884c4392d348587b19cb9eaaf157f13271cd","id":"layerzero","s":"ZRO"},{"a":"0x1b896893dfc86bb67cf57767298b9073d2c1ba2c","id":"pancakeswap-token","s":"CAKE"},{"a":"0x77b7787a09818502305c95d68a2571f090abb135","id":"derive","s":"DRV"},{"a":"0x7189fb5b6504bbff6a852b13b7b82a3c118fdc27","id":"ether-fi","s":"ETHFI"},{"a":"0x76ce01f0ef25aa66cc5f1e546a005e4a63b25609","id":"re-protocol-reusd","s":"REUSD"},{"a":"0x0c709396739b9cfb72bcea6ac691ce0ddf66479c","id":"safo","s":"SAFO"},{"a":"0x93c9932e4afa59201f0b5e63f7d816516f1669fe","id":"first-digital-usd","s":"FDUSD"},{"a":"0x17fc002b466eec40dae837fc4be5c67993ddbd6f","id":"frax","s":"FRAX"},{"a":"0xf0cb2dc0db5e6c66b9a70ac27b06b878da017028","id":"olympus","s":"OHM"},{"a":"0xa0b862f60edef4452f25b4160f177db44deb6cf1","id":"gnosis","s":"GNO"},{"a":"0x11cdb42b0eb46d95f990bedd4695a6e3fa034978","id":"curve-dao-token","s":"CRV"},{"a":"0x021289588cd81dc1ac87ea91e91607eef68303f5","id":"spiko-us-t-bills-money-market-fund","s":"USTBL"},{"a":"0x09199d9a5f4448d0848e4395d065e1ad9c4a1f74","id":"bonk","s":"BONK"},{"a":"0x0c880f6761f1af8d9aa9c466984b80dab9a8c9e8","id":"pendle","s":"PENDLE"},{"a":"0x13ad51ed4f1b7e9dc168d8a00cb3f4ddd85efa60","id":"lido-dao","s":"LDO"},{"a":"0x9623063377ad1b27544c965ccd7342f7ea7e88c7","id":"the-graph","s":"GRT"},{"a":"0x00000000efe302beaa2b3e6e1b18d08d69a9012a","id":"agora-dollar","s":"AUSD"},{"a":"0x498bf2b1e120fed3ad3d42ea2165e9b73f99c1e5","id":"crvusd","s":"CRVUSD"},{"a":"0x6fbbbd8bfb1cd3986b1d05e7861a0f62f87db74b","id":"vision-3","s":"VSN"},{"a":"0x0a1a1a107e45b7ced86833863f482bc5f4ed82ef","id":"usdai","s":"USDAI"},{"a":"0xc845b2894dbddd03858fd2d643b4ef725fe0849d","id":"nvidia-xstock","s":"NVDAX"},{"a":"0xfdd22ce6d1f66bc0ec89b20bf16ccb6670f55a5a","id":"theo-short-duration-us-treasury-fund","s":"THBILL"},{"a":"0x354a6da3fcde098f8389cad84b0182725c6c91de","id":"compound-governance-token","s":"COMP"},{"a":"0x12c2de43878fb1a06c1ead481f11e0c693a719c7","id":"dgrid-ai","s":"DGAI"},{"a":"0xfebded1b0986a8ee107f5ab1a1c5a813491deceb","id":"circle-xstock","s":"CRCLX"},{"a":"0x3b8db18e69d6686ad9371a423afe3dd1065c94f1","id":"espresso","s":"ESP"},{"a":"0x61e030a56d33e8260fdd81f03b162a79fe3449cd","id":"instadapp","s":"FLUID"},{"a":"0x80eede496655fb9047dd39d9f418d5483ed600df","id":"frax-usd","s":"FRXUSD"},{"a":"0x82aF49447D8a07e3bd95BD0d56f35241523fBab1","id":"weth","s":"WETH"}],"optimism":[{"a":"0x0b2c639c533813f4aa9d7837caf62653d097ff85","id":"usd-coin","s":"USDC"},{"a":"0x350a791bfc2c21f9ed5d10980dad2e2638ffa7f6","id":"chainlink","s":"LINK"},{"a":"0x5d3a1ff2b6bab83b63cd9ad0787074081a52ef34","id":"ethena-usde","s":"USDE"},{"a":"0x8d58c0c60b8d6b88fa98b291a646db34d0f98258","id":"ripple-usd","s":"RLUSD"},{"a":"0x6fd9d7ad17242c41f7131d257212c54a0e816691","id":"uniswap","s":"UNI"},{"a":"0xa1cdab15bba75a80df4089cafba013e376957cf5","id":"blackrock-usd-institutional-digital-liquidity-fund","s":"BUIDL"},{"a":"0x76fb31fb4af56892a25e32cfc43de717950c9278","id":"aave","s":"AAVE"},{"a":"0x58538e6a46e07434d7e7375bc268d3cb839c0133","id":"ethena","s":"ENA"},{"a":"0xdc6ff44d5d932cbd77b52e5612ba0529dc6226f1","id":"worldcoin-wld","s":"WLD"},{"a":"0xdcb612005417dc906ff72c87df732e5a90d49e11","id":"euro-coin","s":"EURC"},{"a":"0x6985884c4392d348587b19cb9eaaf157f13271cd","id":"layerzero","s":"ZRO"},{"a":"0x33800de7e817a70a694f31476313a7c572bba100","id":"derive","s":"DRV"},{"a":"0x1eaf7cceaa5dc6d605760718722fbcc58579b3ff","id":"midas-fasanara-global-open","s":"MGLO"},{"a":"0x2e3d870790dc77a83dd1d18184acc7439a53f475","id":"frax","s":"FRAX"},{"a":"0x060cb087a9730e13aa191f31a6d86bff8dfcdcc0","id":"olympus","s":"OHM"},{"a":"0x0994206dfe8de6ec6920ff4d779b0d950605fb53","id":"curve-dao-token","s":"CRV"},{"a":"0xbc7b1ff1c6989f006a1185318ed4e7b5796e66e1","id":"pendle","s":"PENDLE"},{"a":"0xfdb794692724153d1488ccdbe0c56c252596735f","id":"lido-dao","s":"LDO"},{"a":"0x4200000000000000000000000000000000000042","id":"optimism","s":"OP"},{"a":"0xc52d7f23a2e460248db6ee192cb23dd12bddcbf6","id":"crvusd","s":"CRVUSD"},{"a":"0x80eede496655fb9047dd39d9f418d5483ed600df","id":"frax-usd","s":"FRXUSD"},{"a":"0x4200000000000000000000000000000000000006","id":"weth","s":"WETH"}],"base":[{"a":"0x833589fcd6edb6e08f4c7c32d4f71b54bda02913","id":"usd-coin","s":"USDC"},{"a":"0x820c137fa70c8691f0e44dc420a5e53c168921dc","id":"usds","s":"USDS"},{"a":"0x88fb150bdc53a65fe94dea0c9ba0a6daf8c6e196","id":"chainlink","s":"LINK"},{"a":"0x5d3a1ff2b6bab83b63cd9ad0787074081a52ef34","id":"ethena-usde","s":"USDE"},{"a":"0x8d58c0c60b8d6b88fa98b291a646db34d0f98258","id":"ripple-usd","s":"RLUSD"},{"a":"0xc3de830ea07524a0761646a6a4e4be0e114a3c83","id":"uniswap","s":"UNI"},{"a":"0xd879846cbe20751bde8a9342a3cca00a3e56ca47","id":"spiko-amundi-overnight-swap-fund-eur","s":"EURSAFO"},{"a":"0xe904aea5e1b110c9174728fa2effc8aed19e98ef","id":"pax-gold","s":"PAXG"},{"a":"0xb2000000000000000000002feb517dfec7415344","id":"open-usd","s":"OUSD"},{"a":"0x63706e401c06ac8513145b7687a14804d17f814b","id":"aave","s":"AAVE"},{"a":"0x58538e6a46e07434d7e7375bc268d3cb839c0133","id":"ethena","s":"ENA"},{"a":"0xacfe6019ed1a7dc6f7b508c02d1b04ec88cc21bf","id":"venice-token","s":"VVV"},{"a":"0x00f3c42833c3170159af4e92dbb451fb3f708917","id":"internet-computer","s":"ICP"},{"a":"0xbaa5cc21fd487b8fcc2f632f3f4e8d37262a0842","id":"morpho","s":"MORPHO"},{"a":"0x6bb7a212910682dcfdbd5bcbb3e28fb4e8da10ee","id":"gho","s":"GHO"},{"a":"0x5a0f93d040de44e78f251b03c43be9cf317dcf64","id":"janus-henderson-anemoy-aaa-clo-fund","s":"JAAA"},{"a":"0x758a3e0b1f842c9306b783f8a4078c6c8c03a270","id":"usual-usd","s":"USD0"},{"a":"0x60a3e35cc302bfa44cb288bc5a4f316fdb1adb42","id":"euro-coin","s":"EURC"},{"a":"0xa0769f7a8fc65e47de93797b4e21c073c117fc80","id":"eutbl","s":"EUTBL"},{"a":"0x6985884c4392d348587b19cb9eaaf157f13271cd","id":"layerzero","s":"ZRO"},{"a":"0x3055913c90fcc1a6ce9a358911721eeb942013a1","id":"pancakeswap-token","s":"CAKE"},{"a":"0x9d0e8f5b25384c7310cb8c6ae32c8fbeb645d083","id":"derive","s":"DRV"},{"a":"0x6c240dda6b5c336df09a4d011139beaaa1ea2aa2","id":"ether-fi","s":"ETHFI"},{"a":"0x7d214438d0f27afccc23b3d1e1a53906ace5cfea","id":"re-protocol-reusd","s":"REUSD"},{"a":"0x0bb754d8940e283d9ff6855ab5dafbc14165c059","id":"safo","s":"SAFO"},{"a":"0x3f5bf3edac59d650d8fdf9657a71f2f904a3a4ee","id":"aero","s":"AERO"},{"a":"0xd993935e13851dd7517af10687ec7e5022127228","id":"apxusd","s":"APXUSD"},{"a":"0x50da645f148798f68ef2d7db7c1cb22a6819bb2c","id":"spx6900","s":"SPX"},{"a":"0xfcc9cc1209651ed8867332d6f664cf82743a2584","id":"midas-fasanara-global-open","s":"MGLO"},{"a":"0x060cb087a9730e13aa191f31a6d86bff8dfcdcc0","id":"olympus","s":"OHM"},{"a":"0x8ee73c484a26e0a5df2ee2a4960b789967dd0415","id":"curve-dao-token","s":"CRV"},{"a":"0x2a66d51407b84b82b5aff3dec4d49f72cbcd322a","id":"beam-2","s":"BEAM"},{"a":"0xe4880249745eac5f1ed9d8f7df844792d560e750","id":"spiko-us-t-bills-money-market-fund","s":"USTBL"},{"a":"0x0b3e328455c4059eeb9e3f84b5543f74e24e7e1b","id":"virtual-protocol","s":"VIRTUAL"},{"a":"0xa99f6e6785da0f5d6fb42495fe424bce029eeb3e","id":"pendle","s":"PENDLE"},{"a":"0x00000000efe302beaa2b3e6e1b18d08d69a9012a","id":"agora-dollar","s":"AUSD"},{"a":"0xb9e1fd5a02d3a33b25a14d661414e6ed6954a721","id":"soon-2","s":"SOON"},{"a":"0x182fa643e5f29d5eca75e7b9cf9336a3fe4620b2","id":"o1-exchange","s":"O"},{"a":"0x417ac0e078398c154edfadd9ef675d30be60af93","id":"crvusd","s":"CRVUSD"},{"a":"0x0a1a1a107e45b7ced86833863f482bc5f4ed82ef","id":"usdai","s":"USDAI"},{"a":"0xfdd22ce6d1f66bc0ec89b20bf16ccb6670f55a5a","id":"theo-short-duration-us-treasury-fund","s":"THBILL"},{"a":"0x2c271ddf484ac0386d216eb7eb9ff02d4dc0f6aa","id":"apyusd","s":"APYUSD"},{"a":"0x9e1028f5f1d5ede59748ffcee5532509976840e0","id":"compound-governance-token","s":"COMP"},{"a":"0x19cf86d38ae55d1dc08f50588f11b6acc297f977","id":"alpha-bulgaria-warrants","s":"ALFW"},{"a":"0xcb7787e319691e0993103929cf7199bf9dfa4ec8","id":"hastra-auto","s":"AUTO"},{"a":"0x9c632e6aaa3ea73f91554f8a3cb2ed2f29605e0c","id":"chain-2","s":"XCN"},{"a":"0x624e2e7fdc8903165f64891672267ab0fcb98831","id":"sosovalue","s":"SOSO"},{"a":"0x61a10e8556bed032ea176330e7f17d6a12a10000","id":"unity-usd","s":"UUSD"},{"a":"0xbd4dfc058eb95b8de5ceaf39966a1a70f5556f78","id":"allunity-chf","s":"CHFAU"},{"a":"0xa81a52b4dda010896cdd386c7fbdc5cdc835ba23","id":"origintrail","s":"TRAC"},{"a":"0x4200000000000000000000000000000000000006","id":"weth","s":"WETH"}],"solana":[{"a":"Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB","id":"tether","s":"USDT"},{"a":"EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v","id":"usd-coin","s":"USDC"},{"a":"USDSwr9ApdHk5bvJKMjzff41FfuX8bSxdKcR81vTwcA","id":"usds","s":"USDS"},{"a":"LinkhB3afbBKb2EQQu7s7umdZceV3wcvAUJhQAfQ23L","id":"chainlink","s":"LINK"},{"a":"DEkqHyPN7GMRJ5cArtQFAWefqbZb33Hyf6s5iCwjEonT","id":"ethena-usde","s":"USDE"},{"a":"2u1tszSeqZ3qBWF3uNGPFc8TzMk2tdiwknnRMWGWjGWH","id":"global-dollar","s":"USDG"},{"a":"A1KLoBrKBde8Ty9qtNQUtq3C2ortoC3u7twggz7sEto6","id":"ondo-us-dollar-yield","s":"USDY"},{"a":"2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo","id":"paypal-usd","s":"PYUSD"},{"a":"7LWanZteUKtvFjv4MHYgKXXdAuCQYFPJysL9pxxdRQGn","id":"hashnote-usyc","s":"USYC"},{"a":"USD1ttGY1N17NEEHLmELoaybftRBUSErhqYiQzvEmuB","id":"usd1-wlfi","s":"USD1"},{"a":"5GgRAEmv8ZxF2PR5hY72Qs5x1bnQ6UK2RbTPoqJ3wSwW","id":"pax-gold","s":"PAXG"},{"a":"GyWgeqpy5GueU2YbkE8xqUeVEokCMMCEeUrfbtMw6phr","id":"blackrock-usd-institutional-digital-liquidity-fund","s":"BUIDL"},{"a":"ousd2mJsPEckLHcSCDxyKD7NDGARZcfLbDZkKiatYHB","id":"open-usd","s":"OUSD"},{"a":"AavE1kKKnesPw4MuRJmJ9jZs9QzEE8CPxQ3ViczUDfc1","id":"aave","s":"AAVE"},{"a":"72QvBVwpxqmheEPfaCwWSWqEFsUy3rhWt6JhQBMNTwD1","id":"ethena","s":"ENA"},{"a":"72puLt71H93Z9CzHuBRTwFpL4TG3WZUhnoCC7p8gxigu","id":"usdgo","s":"USDGO"},{"a":"pumpCmXqMfrsAkQ5r49WcJnRayYRqmXz6ae8H7H9Dfn","id":"pump-fun","s":"PUMP"},{"a":"CCz3SGVziFeLYk2xfEstkiqJfYkjaSWb2GCABYsVcjo2","id":"superstate-short-duration-us-government-securities-fund-ustb","s":"USTB"},{"a":"JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN","id":"jupiter-exchange-solana","s":"JUP"},{"a":"AAAJXeGjpKu7W3X4QTSU4pm1Wbj4G2LPcdg7A6xJLLyG","id":"janus-henderson-anemoy-aaa-clo-fund","s":"JAAA"},{"a":"rndrizKT3MK1iimdxRdWabcF7Zg7AR5T4nud4EkHBof","id":"render-token","s":"RENDER"},{"a":"1NJMqVM4PadjuzYmeB7zV7q7DV8oB3ExaQCd9x6KsLz","id":"injective-protocol","s":"INJ"},{"a":"HzwqbKZw8HxMN6bF2yFZNrht3c2iXXzpKcFu7uBEDKtr","id":"euro-coin","s":"EURC"},{"a":"HsRpHQn6VbyMs5b5j5SV6xQ2VvpvvCCzu19GjytVSCoz","id":"starknet","s":"STRK"},{"a":"4qQeZ5LwSz6HuupUu8jCtgXyW1mYQcNbFAW1sWZp89HL","id":"pancakeswap-token","s":"CAKE"},{"a":"APhcqtzE73es3KAGiVksZFMLGwJDiAey5qZKUrQHEHfS","id":"sofiusd","s":"SOFID"},{"a":"HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3","id":"pyth-network","s":"PYTH"},{"a":"4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R","id":"raydium","s":"RAY"},{"a":"i7u4r16TcsJTgq1kAG8opmVZyVnAKBwLKu6ZPMwzxNc","id":"ousg","s":"OUSG"},{"a":"2uxaYT1fVrp6Fg2BrxQcyKSW91hefM6dG9krpbeDiirT","id":"re-protocol-reusd","s":"REUSD"},{"a":"9zNQRsGLjNKwCUU5Gq5LR8beUCPzQMVMqKAi3SSZh54u","id":"first-digital-usd","s":"FDUSD"},{"a":"HAYQtfJEQ9DbDbaHEhxfGsWbSZ3ywthdsVB3PuB72DYe","id":"apxusd","s":"APXUSD"},{"a":"5Y8NV33Vv7WbnLfq3zBcKSdYPrk7g2KoiQoe7M2tcxp5","id":"onyc","s":"ONYC"},{"a":"J3NKxxXZcnNiMjKw9hYb2K4LUxgwB6t1FtPtQVsv3KFr","id":"spx6900","s":"SPX"},{"a":"6p6xgHyF7AeE6TZkSmFsko444wqoP15icUSqi2jfGiPN","id":"official-trump","s":"TRUMP"},{"a":"2zMMhcVQEXDtdE6vsFS7S7D5oUodfJHE8vd1gnBouauv","id":"pudgy-penguins","s":"PENGU"},{"a":"2Xva1NeLRuBFdK41gEuXqgeWtnKKDve9PKeCnMEpNG6K","id":"olympus","s":"OHM"},{"a":"WLFinEv6ypjkczcS83FZqFpgFZYwQXutRbxGe7oC16g","id":"world-liberty-financial","s":"WLFI"},{"a":"Grass7B4RdKfBCjTKgSqnXkqjwiGvQyFbuSCUJr3XXjs","id":"grass","s":"GRASS"},{"a":"6FrrzDk5mQARGc1TDYoyVnSyRdds1t4PbtohCD6p3tgG","id":"usx","s":"USX"},{"a":"DghpMkatCiUsofbTmid3M3kAbDTPqDwKiYHnudXeGG52","id":"societe-generale-forge-eurcv","s":"EURCV"},{"a":"3iQL8BFS2vE7mww4ehAqQHAsbmRNCrPxizWAT2Zfyr9y","id":"virtual-protocol","s":"VIRTUAL"},{"a":"DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263","id":"bonk","s":"BONK"},{"a":"GArhnnDj3GYhmQeApKVXaRv4TQFwhPcs3SNF6FXsTeXq","id":"nest-blackopal-liquidstone-ii-vault","s":"NOPAL"},{"a":"BPxxfRCXkUVhig4HS1Lh7kZqV6SPJhzfEk4x6fVBjPCy","id":"backpack","s":"BP"},{"a":"AUSD1jCcCyPLybk1YnvPWsHQSrZ46dxwoMniN4N2UEB9","id":"agora-dollar","s":"AUSD"},{"a":"4eDf52YYzL6i6gbZ6FXqrLUPXbtP61f1gPSFM66M4XHe","id":"soon-2","s":"SOON"},{"a":"ZBCNpuD7YMXzTHB2fhGkGi78MNsHGLRXUhRewNRm9RU","id":"zebec-network","s":"ZBCN"},{"a":"CASHx9KJUStyftLFWGvEVf59SGeG9sh5FfcnZMVPCASH","id":"cash-4","s":"CASH"},{"a":"7JA5eZdCzztSfQbJvS8aVVxMFfd81Rs9VvwnocV1mKHu","id":"geodnet","s":"GEOD"}]};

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

// Multicall3: menggabungkan banyak panggilan balanceOf + decimals jadi satu
// eth_call per jaringan, supaya daftar koin tidak membanjiri RPC publik.
var MULTICALL3 = '0xcA11bde05977b3631167028862bE2a173976CA11';

function padHex32(hex) {
  hex = String(hex).replace(/^0x/, '');
  while (hex.length < 64) hex = '0' + hex;
  return hex;
}

function encodeTryAggregate(calls) {
  var n = calls.length;
  var out = 'bce38bd7' + padHex32('0') + padHex32((64).toString(16)) + padHex32(n.toString(16));
  var tupleOffset = n * 32;
  var tuples = '';
  calls.forEach(function (c) {
    out += padHex32(tupleOffset.toString(16));
    var data = c.data.replace(/^0x/, '');
    var dataLen = data.length / 2;
    var paddedLen = Math.ceil(dataLen / 32) * 32;
    var padded = data;
    while (padded.length < paddedLen * 2) padded += '00';
    tuples += padHex32(c.to.slice(2).toLowerCase()) + padHex32((64).toString(16)) + padHex32(dataLen.toString(16)) + padded;
    tupleOffset += 96 + paddedLen;
  });
  return '0x' + out + tuples;
}

function decodeTryAggregate(hex) {
  hex = String(hex).replace(/^0x/, '');
  function u256(byteOff) {
    return BigInt('0x' + hex.slice(byteOff * 2, byteOff * 2 + 64));
  }
  var arrOff = Number(u256(0));
  var len = Number(u256(arrOff));
  var out = [];
  for (var i = 0; i < len; i++) {
    var elOff = arrOff + 32 + Number(u256(arrOff + 32 + i * 32));
    var success = u256(elOff) === BigInt(1);
    var dataOff = Number(u256(elOff + 32));
    var dlen = Number(u256(elOff + dataOff));
    out.push({
      success: success,
      data: '0x' + hex.slice((elOff + dataOff + 32) * 2, (elOff + dataOff + 32 + dlen) * 2)
    });
  }
  return out;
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
  jobs.push(fetchEvmTokens(wallet).catch(function () {
    // Cadangan kalau Multicall gagal: cek USDT/USDC seperti sebelumnya.
    return fetchEvmStables(wallet);
  }));
  return Promise.allSettled(jobs).then(function (results) {
    var assets = [];
    var failed = 0;
    results.forEach(function (r) {
      if (r.status === 'fulfilled') {
        var v = r.value;
        if (Array.isArray(v)) {
          v.forEach(function (a) { if (a.amount > 0) assets.push(a); });
        } else if (v.amount > 0) assets.push(v);
      } else failed += 1;
    });
    if (assets.length === 0 && failed === results.length) {
      throw new Error('Tidak bisa terhubung ke RPC ' + chain.name + '. Coba lagi nanti.');
    }
    return assets;
  });
}

// Cek saldo semua koin di TOP_TOKENS untuk jaringan ini dalam satu panggilan
// Multicall (balanceOf + decimals per koin). Koin yang panggilannya gagal
// dilewati, bukan menggagalkan semuanya.
function fetchEvmTokens(wallet) {
  var tokens = TOP_TOKENS[wallet.chain] || [];
  var calls = [];
  tokens.forEach(function (t) {
    calls.push({ to: t.a, data: '0x70a08231' + wallet.address.slice(2).toLowerCase().padStart(64, '0') });
    calls.push({ to: t.a, data: '0x313ce567' });
  });
  return rpcCall(CHAINS[wallet.chain].rpc, 'eth_call', [{ to: MULTICALL3, data: encodeTryAggregate(calls) }, 'latest'])
    .then(function (hex) {
      var parts = decodeTryAggregate(hex);
      var out = [];
      tokens.forEach(function (t, i) {
        var bal = parts[i * 2];
        var dec = parts[i * 2 + 1];
        if (!bal || !dec || !bal.success || !dec.success) return;
        var decimals = Number(hexToAmount(dec.data, 0));
        var amount = hexToAmount(bal.data, decimals);
        if (amount > 0) out.push({ symbol: t.s, amount: amount, coingeckoId: t.id });
      });
      return out;
    });
}

function fetchEvmStables(wallet) {
  var chain = CHAINS[wallet.chain];
  var jobs = chain.tokens.map(function (token) {
    var data = '0x70a08231' + wallet.address.slice(2).toLowerCase().padStart(64, '0');
    return rpcCall(chain.rpc, 'eth_call', [{ to: token.address, data: data }, 'latest'])
      .then(function (hex) {
        return {
          symbol: token.symbol,
          amount: hexToAmount(hex, token.decimals),
          coingeckoId: token.symbol === 'USDT' ? 'tether' : 'usd-coin'
        };
      });
  });
  return Promise.allSettled(jobs).then(function (results) {
    var out = [];
    results.forEach(function (r) { if (r.status === 'fulfilled' && r.value.amount > 0) out.push(r.value); });
    return out;
  });
}

function fetchSolanaWallet(wallet) {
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
      var token = (TOP_TOKENS.solana || []).find(function (t) { return t.a === info.mint; });
      if (!token) return; // hanya koin yang ada harganya di CoinGecko
      var uiAmount = info.tokenAmount && info.tokenAmount.uiAmount;
      if (uiAmount > 0) out.push({ symbol: token.s, amount: uiAmount, coingeckoId: token.id });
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

function fetchPrices(ids) {
  var list = (ids && ids.length) ? ids : ['ethereum', 'binancecoin', 'matic-network', 'solana'];
  var chunks = [];
  for (var i = 0; i < list.length; i += 100) chunks.push(list.slice(i, i + 100));
  return Promise.all(chunks.map(function (part) {
    var url = 'https://api.coingecko.com/api/v3/simple/price?ids=' + part.join(',') +
      '&vs_currencies=usd,idr&include_24hr_change=true';
    return fetchWithTimeout(url, {}, 15000).then(function (res) {
      if (!res.ok) throw new Error('CoinGecko HTTP ' + res.status);
      return res.json();
    });
  })).then(function (parts) {
    var json = {};
    parts.forEach(function (part) {
      Object.keys(part).forEach(function (k) { json[k] = part[k]; });
    });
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

function priceFor(chain, asset) {
  if (STABLES[asset.symbol]) return { usd: 1, change24h: 0 };
  var id = asset.coingeckoId || CHAINS[chain].priceId;
  var p = state.prices[id];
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

  var jobs = state.wallets.map(function (wallet) {
    var fetcher = wallet.chain === 'solana' ? fetchSolanaWallet : fetchEvmWallet;
    return fetcher(wallet).then(function (assets) {
      return { wallet: wallet, assets: assets };
    }).catch(function (err) {
      state.balances[wallet.id] = {
        loading: false, assets: [], totalUsd: 0,
        error: (err && err.message) || 'Gagal memuat saldo.'
      };
      return null;
    });
  });
  Promise.all(jobs).then(function (results) {
    var ids = {};
    state.wallets.forEach(function (w) { ids[CHAINS[w.chain].priceId] = true; });
    results.forEach(function (r) {
      if (!r) return;
      r.assets.forEach(function (a) { if (a.coingeckoId) ids[a.coingeckoId] = true; });
    });
    return fetchPrices(Object.keys(ids)).then(function () {
      results.forEach(function (r) {
        if (!r) return;
        var enriched = r.assets.map(function (a) {
          var p = priceFor(r.wallet.chain, a);
          return {
            symbol: a.symbol,
            amount: a.amount,
            usdValue: a.amount * p.usd,
            change24h: p.change24h
          };
        });
        enriched.sort(function (x, y) { return y.usdValue - x.usdValue; });
        var total = enriched.reduce(function (s, a) { return s + a.usdValue; }, 0);
        state.balances[r.wallet.id] = { loading: false, assets: enriched, totalUsd: total, error: null };
      });
    });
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
      rows = '<p class="wallet-status">Tidak ada saldo untuk koin yang ada harganya di CoinGecko.</p>';
    } else {
      rows = '<table class="balance-table"><tbody>' + b.assets.map(function (a) {
        var chg = (a.change24h === undefined || a.change24h === null) ? '' :
          ' <span class="coin-change ' + (a.change24h >= 0 ? 'positive' : 'negative') + '">' + escapeHtml(fmtPct(a.change24h)) + '</span>';
        return '<tr><td>' + escapeHtml(a.symbol) + ' — ' + escapeHtml(state.hidden ? '••••••' : fmtCrypto(a.amount)) + '</td>' +
          '<td>' + escapeHtml(fmtFiat(a.usdValue)) + chg + '</td></tr>';
      }).join('') + '</tbody></table>';
    }
    var totalLine = (!b.loading && !b.error)
      ? '<p class="wallet-total">Total: ' + escapeHtml(fmtFiat(b.totalUsd)) + (b.assets.length ? ' · ' + b.assets.length + ' koin' : '') + '</p>'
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
      '<span class="wallet-status">' + escapeHtml(chain.name) + ' &middot; native + koin utama</span>' +
      '<button type="button" class="btn btn-danger" data-delete="' + escapeHtml(w.id) + '">Hapus</button>' +
      '</div>' +
      '</article>';
  }).join('');
}

function render() {
  $('btnUsd').classList.toggle('active', state.currency === 'USD');
  $('btnIdr').classList.toggle('active', state.currency === 'IDR');
  $('btnToggleHide').textContent = state.hidden ? 'Tampilkan Saldo' : 'Sembunyikan Saldo';
  $('btnExportCsv').disabled = state.wallets.length === 0;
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

// ---------- Export CSV ----------

function csvEscape(value) {
  var s = String(value === undefined || value === null ? '' : value);
  if (s.indexOf(',') !== -1 || s.indexOf('"') !== -1 || s.indexOf('\n') !== -1) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

function exportCsv() {
  if (state.wallets.length === 0) return;
  var lines = [];
  lines.push(['Wallet', 'Jaringan', 'Alamat', 'Simbol', 'Jumlah', 'Nilai USD', 'Perubahan 24j (%)'].map(csvEscape).join(','));
  var grandTotal = 0;
  state.wallets.forEach(function (w) {
    var chain = CHAINS[w.chain];
    var b = state.balances[w.id] || { assets: [], totalUsd: 0 };
    grandTotal += b.totalUsd || 0;
    if (!b.assets || b.assets.length === 0) {
      lines.push([w.label, chain.name, w.address, '', '', '', ''].map(csvEscape).join(','));
      return;
    }
    b.assets.forEach(function (a) {
      lines.push([
        w.label,
        chain.name,
        w.address,
        a.symbol,
        a.amount,
        (a.usdValue === undefined || a.usdValue === null) ? '' : a.usdValue.toFixed(2),
        (a.change24h === undefined || a.change24h === null) ? '' : a.change24h.toFixed(2)
      ].map(csvEscape).join(','));
    });
  });
  lines.push(['TOTAL', '', '', '', '', grandTotal.toFixed(2), ''].map(csvEscape).join(','));
  var csv = '\uFEFF' + lines.join('\n');
  var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'portfolio-' + new Date().toISOString().slice(0, 10) + '.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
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

$('btnExportCsv').addEventListener('click', exportCsv);

$('btnDemoWallet').addEventListener('click', function () {
  addWallet('Demo Ethereum', 'ethereum', '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045');
});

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
