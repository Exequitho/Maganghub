<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class AuthController
{
    public function showLogin()
    {
        return view('welcome');
    }

    public function login(Request $request)
    {
        $request->validate([
            'username' => 'required|string',
            'password' => 'required|string',
        ]);

        $user = $request->input('username');
        $pass = $request->input('password');

        if ($user === 'user' && $pass === 'password') {
            session(['is_logged_in' => true, 'username' => $user]);
            return redirect()->route('dashboard');
        }

        return back()->withErrors(['credentials' => 'Username or password incorrect'])->withInput();
    }

    public function logout(Request $request)
    {
        $request->session()->flush();
        return redirect('/');
    }
}
