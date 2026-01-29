<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\RoomController;
use App\Http\Controllers\RoomBookingController;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::get('dashboard', function () {
    return Inertia::render('dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::resource('employees', EmployeeController::class)->middleware(['auth', 'verified']);
Route::resource('rooms', RoomController::class)->middleware(['auth', 'verified']);

// Room booking routes
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('rooms/{room}/book', [RoomBookingController::class, 'create'])->name('rooms.book.create');
    Route::post('rooms/{room}/book', [RoomBookingController::class, 'store'])->name('rooms.book.store');
    Route::delete('bookings/{roomBooking}', [RoomBookingController::class, 'destroy'])->name('bookings.destroy');
    Route::get('rooms/{room}/availability', [RoomBookingController::class, 'availability'])->name('rooms.availability');
});

require __DIR__.'/settings.php';
