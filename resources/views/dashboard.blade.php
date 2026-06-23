<!doctype html>
<html lang="id">

<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Dashboard Produksi Simpul</title>

    <link rel="stylesheet" href="{{ asset('assets/css/dashboard.css') }}?v={{ time() }}" />
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css" />
    <!-- <link rel="stylesheet" href="{{ asset('assets/css/dashboard.css') }}?v={{ time() }}" /> -->
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
</head>

<body>
    <div class="app">
        <!-- Sidebar -->
        <aside id="sidebar" class="sidebar">
            <div class="brand-card">
                <div class="brand-logos">
                    <img class="brand-logo" src="assets/logo-kemenhub.png" alt="Kemenhub" />
                    <img class="brand-logo" src="assets/logo-intram.webp" alt="Intram" />
                </div>
                <div class="brand-text">
                    <div class="brand-title">Dashboard Produksi<br />Simpul</div>
                    <div class="brand-subtitle">Ringkasan → Detail Kawasan</div>
                </div>
            </div>

            <div class="nav-section">
                <div class="nav-label">MENU</div>
                <div id="navMenu" class="nav-list"></div>
            </div>

            <div class="nav-section">
                <div class="nav-label">KAWASAN</div>
                <div id="navKawasan" class="nav-list"></div>
            </div>

            <div class="sidebar-footer">
                <span>© Dashboard Produksi Simpul</span>
            </div>
        </aside>

        <!-- Main -->
        <main class="main">
            <header class="topbar">
                <div class="topbar-left">
                    <div class="left-actions">
                        <button class="btn" id="btnSidebar" type="button" title="Sembunyikan/Tampilkan sidebar">
                            <i class="fa-solid fa-bars"></i>
                        </button>

                        <div class="page-title">
                            <div id="pageHeading" class="page-heading">
                                Ringkasan Nasional
                            </div>
                            <div id="pageSubheading" class="page-subheading">
                                Angkutan Lebaran • semua kawasan
                            </div>
                        </div>
                    </div>
                </div>

                <div class="topbar-right">
                    <div class="control-group">
                        <label class="control-label">Event</label>
                        <select id="eventSelect" class="select"></select>
                    </div>

                    <div class="control-group">
                        <label class="control-label">Pilih kawasan</label>
                        <select id="siteSelect" class="select"></select>
                    </div>

                    <div class="control-group">
                        <div class="control-label">Periode</div>
                        <div class="date-range-inline">
                            <input type="date" id="dateFrom" class="input-date" />
                            <span class="date-sep">—</span>
                            <input type="date" id="dateTo" class="input-date" />
                        </div>
                    </div>

                    <button id="btnPlay" class="btn btn-primary" title="Putar otomatis (slide)">
                        <i class="fa-solid fa-play"></i> Play Slide
                    </button>
                    <button id="btnStop" class="btn btn-soft" title="Hentikan slide">
                        <i class="fa-solid fa-stop"></i> Stop Slide
                    </button>

                    <button id="btnFullscreen" class="btn btn-soft" title="Fullscreen">
                        <i class="fa-solid fa-up-right-and-down-left-from-center"></i>
                        Fullscreen
                    </button>

                    <button id="btnRefresh" class="btn btn-soft" title="Refresh (tanpa cache)">
                        <i class="fa-solid fa-rotate"></i> Refresh
                    </button>

                    <form method="POST" action="{{ route('logout') }}" style="display:inline;">
                        @csrf
                        <button type="submit" class="btn btn-primary" title="Logout">
                            <i class="fa-solid fa-right-from-bracket"></i>Logout</button>
                    </form>
                </div>
            </header>

            <section id="content" class="content"></section>
            <footer class="footer">
                <span id="lastUpdated">Last updated: -</span>
            </footer>
        </main>
    </div>

    <script type="module" src="{{ asset('assets/js/dashboard.js') }}?v={{ time() }}"></script>
</body>

</html>