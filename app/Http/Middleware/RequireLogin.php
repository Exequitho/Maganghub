<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class RequireLogin
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next)
    {
        if (! session('is_logged_in') || session('username') !== 'user') {
            return redirect('/');
        }

        return $next($request);
    }
}
