<?php

namespace App\Http\Controllers;

use App\Models\Room;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Validator;

class RoomController extends Controller
{
    public function index(Request $request)
    {
        $query = Room::with(['bookings' => function ($query) {
            $query->where('start_time', '<=', now())
                  ->where('end_time', '>=', now());
        }]);

        // Search by room code
        if ($request->has('search') && $request->search) {
            $query->where('room_code', 'like', '%' . $request->search . '%');
        }

        // Filter by status
        if ($request->has('status') && $request->status) {
            $query->where('status', $request->status);
        }

        // Filter by capacity
        if ($request->has('min_capacity') && $request->min_capacity) {
            $query->where('capacity', '>=', $request->min_capacity);
        }

        $rooms = $query->orderBy('room_code')
            ->paginate($request->get('per_page', 10))
            ->withQueryString();

        return Inertia::render('rooms/index', [
            'rooms' => $rooms,
            'statuses' => Room::getStatuses(),
            'filters' => $request->only(['search', 'status', 'min_capacity', 'per_page']),
        ]);
    }

    public function create()
    {
        return Inertia::render('rooms/create', [
            'statuses' => Room::getStatuses(),
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'room_code' => 'required|string|max:50|unique:rooms,room_code',
            'capacity' => 'required|integer|min:1|max:1000',
            'status' => 'required|in:available,occupied,maintenance,reserved',
        ]);

        if ($validator->fails()) {
            return redirect()->back()
                ->withErrors($validator)
                ->withInput();
        }

        Room::create($request->all());

        return redirect()->route('rooms.index')
            ->with('success', 'Room created successfully.');
    }

    public function show(Room $room)
    {
        $room->load(['bookings' => function ($query) {
            $query->with(['employee', 'bookedBy'])
                  ->orderBy('start_time', 'desc')
                  ->take(20);
        }]);

        return Inertia::render('rooms/show', [
            'room' => $room,
        ]);
    }

    public function edit(Room $room)
    {
        return Inertia::render('rooms/edit', [
            'room' => $room,
            'statuses' => Room::getStatuses(),
        ]);
    }

    public function update(Request $request, Room $room)
    {
        $validator = Validator::make($request->all(), [
            'room_code' => 'required|string|max:50|unique:rooms,room_code,' . $room->id,
            'capacity' => 'required|integer|min:1|max:1000',
            'status' => 'required|in:available,occupied,maintenance,reserved',
        ]);

        if ($validator->fails()) {
            return redirect()->back()
                ->withErrors($validator)
                ->withInput();
        }

        $room->update($request->all());

        return redirect()->route('rooms.index')
            ->with('success', 'Room updated successfully.');
    }

    public function destroy(Room $room)
    {
        // Check if room has active bookings
        $activeBookings = $room->activeBookings()->count();
        if ($activeBookings > 0) {
            return redirect()->route('rooms.index')
                ->with('error', 'Cannot delete room with active bookings.');
        }

        $room->delete();

        return redirect()->route('rooms.index')
            ->with('success', 'Room deleted successfully.');
    }
}
