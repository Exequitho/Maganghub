<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login - Dashboard Angkutan Lebaran 2026</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Lucide Icons for aesthetic touch -->
    <script src="https://unpkg.com/lucide@latest"></script>
    <style>
        .bg-bootstrap-blue {
            background-color: #2745b4;
        }

        .text-bootstrap-blue {
            color: #2745b4;
        }

        .border-bootstrap-blue {
            border-color: #2745b4;
        }

        .btn-primary-custom {
            background-color: #2745b4;
            transition: all 0.3s ease;
        }

        .btn-primary-custom:hover {
            background-color: #2f62ff;
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(13, 110, 253, 0.3);
        }
    </style>
</head>

<body class="bg-gray-50 flex items-center justify-center min-h-screen p-4">

    <div class="max-w-md w-full">
        <!-- Logo/Header Area -->
        <div class="text-center mb-4">
            <div class="inline-flex items-center justify-center w-20 h-20 gap-6">
                <img
                    class="brand-logo"
                    src="assets/logo-kemenhub.png"
                    alt="Kemenhub" />

                <img
                    class="brand-logo"
                    src="assets/logo-intram.webp"
                    alt="Intram" />
            </div>
            <h1 class="text-2xl font-bold text-gray-800 mt-2">Dashboard Posko</h1>
        </div>

        <!-- Login Card -->
        <div class="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
            <!-- Decorative Top Bar -->
            <div class="h-2 bg-bootstrap-blue"></div>

            <div class="p-8">
                <h2 class="text-xl font-semibold text-gray-800 mb-6 text-center">Silakan Login</h2>

                <form action="{{ route('login') }}" method="POST" class="space-y-5">
                    @csrf

                    @if($errors->has('credentials'))
                    <div class="text-sm text-red-600">{{ $errors->first('credentials') }}</div>
                    @endif
                    <!-- Email/Username -->
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Username / NIP</label>
                        <div class="relative">
                            <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                                <i data-lucide="user" class="w-5 h-5"></i>
                            </span>
                            <input type="text" name="username" value="{{ old('username') }}" required
                                class="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-bootstrap-blue sm:text-sm"
                                placeholder="Masukkan username">
                        </div>
                    </div>

                    <!-- Password -->
                    <div>
                        <div class="flex items-center justify-between mb-2">
                            <label class="block text-sm font-medium text-gray-700">Kata Sandi</label>
                            <a href="#" class="text-xs text-bootstrap-blue hover:underline">Lupa sandi?</a>
                        </div>
                        <div class="relative">
                            <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                                <i data-lucide="lock" class="w-5 h-5"></i>
                            </span>
                            <input type="password" name="password" required
                                class="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-bootstrap-blue sm:text-sm"
                                placeholder="••••••••">
                        </div>
                    </div>

                    <!-- Remember Me -->
                    <div class="flex items-center">
                        <input id="remember-me" name="remember-me" type="checkbox"
                            class="h-4 w-4 text-bootstrap-blue focus:ring-blue-500 border-gray-300 rounded">
                        <label for="remember-me" class="ml-2 block text-sm text-gray-700">
                            Ingat sesi saya
                        </label>
                    </div>

                    <!-- Submit Button -->
                    <button type="submit"
                        class="btn-primary-custom w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                        Masuk ke Dashboard
                    </button>
                </form>

                <!-- Footer Card -->
                <div class="mt-8 pt-6 border-t border-gray-100 text-center">
                    <p class="text-xs text-gray-400">
                        &copy; 2026 Kementerian Perhubungan RI <br>
                        Sistem Informasi Pengendalian Arus Mudik
                    </p>
                </div>
            </div>
        </div>

        <!-- Info Helper -->
        <div class="mt-6 flex items-center justify-center space-x-4 text-xs text-gray-500">
            <span class="flex items-center"><i data-lucide="shield-check" class="w-3 h-3 mr-1"></i> Koneksi Aman</span>
            <span class="flex items-center"><i data-lucide="help-circle" class="w-3 h-3 mr-1"></i> Bantuan IT</span>
        </div>
    </div>

    <script>
        // Initialize Lucide icons
        lucide.createIcons();
    </script>
</body>

</html>