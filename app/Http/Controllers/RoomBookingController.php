<?php

namespace App\Http\Controllers;

use App\Models\Room;
use App\Models\RoomBooking;
use App\Models\Employee;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Validator;
use Illuminate\Http\JsonResponse;

class RoomBookingController extends Controller
{
    public function create(Room $room)
    {
        $room->load('bookings');
        $employees = Employee::where('status', 'active')->get();

        return Inertia::render('rooms/book', [
            'room' => $room,
            'employees' => $employees,
        ]);
    }

    public function store(Request $request, Room $room)
    {
        $validator = Validator::make($request->all(), [
            'employee_id' => 'nullable|exists:employees,id',
            'guest_count' => 'required|integer|min:1|max:' . $room->capacity,
            'start_time' => 'required|date|after:now',
            'end_time' => 'required|date|after:start_time',
            'purpose' => 'nullable|string|max:500',
        ]);

        if ($validator->fails()) {
            return redirect()->back()
                ->withErrors($validator)
                ->withInput();
        }

        // Check room availability
        $conflictingBookings = $room->bookings()
            ->forDateRange($request->start_time, $request->end_time)
            ->count();

        if ($conflictingBookings > 0) {
            return redirect()->back()
                ->with('error', 'Room is already booked for this time period.')
                ->withInput();
        }

        RoomBooking::create([
            'room_id' => $room->id,
            'employee_id' => $request->employee_id,
            'guest_count' => $request->guest_count,
            'start_time' => $request->start_time,
            'end_time' => $request->end_time,
            'purpose' => $request->purpose,
            'booked_by' => auth()->id(),
        ]);

        return redirect()->route('rooms.show', $room)
            ->with('success', 'Room booked successfully.');
    }

    public function destroy(RoomBooking $roomBooking)
    {
        $room = $roomBooking->room;
        $roomBooking->delete();

        return redirect()->route('rooms.show', $room)
            ->with('success', 'Booking cancelled successfully.');
    }

    public function availability(Request $request, Room $room): JsonResponse
    {
        $request->validate([
            'start_time' => 'required|date',
            'end_time' => 'required|date|after:start_time',
        ]);

        $conflictingBookings = $room->bookings()
            ->forDateRange($request->start_time, $request->end_time)
            ->count();

        return response()->json([
            'available' => $conflictingBookings === 0 && $room->status === 'available',
            'conflicts' => $conflictingBookings,
        ]);
    }
}
