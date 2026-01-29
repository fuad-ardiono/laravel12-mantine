# Dokumentasi Sistem Manajemen Ruangan dan Karyawan

## Daftar Isi
1. [Overview Teknis](#overview-teknis)
2. [Database Design](#database-design)
3. [Fitur Room Management](#fitur-room-management)
4. [Fitur Room Booking](#fitur-room-booking)
5. [Fitur Employee Management](#fitur-employee-management)
6. [User Interface](#user-interface)
7. [Security & Validation](#security--validation)

---

## Overview Teknis

### Arsitektur Aplikasi

Sistem ini dibangun dengan arsitektur **Full-Stack SPA (Single Page Application)** menggunakan:

- **Backend**: Laravel 12.0 (PHP 8.2+)
- **Frontend**: React 19.2.0 dengan TypeScript
- **UI Framework**: Mantine UI v8.3.13
- **State Management**: Inertia.js untuk seamless frontend-backend integration
- **Styling**: Tailwind CSS 4.0 dengan PostCSS
- **Build Tool**: Vite 7.0.4

### Teknologi Stack Lengkap

#### Backend Dependencies
```json
{
  "php": "^8.2",
  "laravel/framework": "^12.0",
  "laravel/fortify": "^1.30",
  "inertiajs/inertia-laravel": "^2.0",
  "laravel/wayfinder": "^0.1.9"
}
```

#### Frontend Dependencies
```json
{
  "react": "^19.2.0",
  "@inertiajs/react": "^2.3.7",
  "@mantine/core": "^8.3.13",
  "@mantine/form": "^8.3.13",
  "@mantine/dates": "^8.3.13",
  "@mantine/notifications": "^8.3.13",
  "tailwindcss": "^4.0.0",
  "typescript": "^5.7.2",
  "vite": "^7.0.4"
}
```

### Konfigurasi Development Environment

#### Prerequisites
- PHP 8.2 atau lebih tinggi
- Node.js 18+ 
- Composer
- Database (MySQL/PostgreSQL/SQLite)

#### Setup Commands
```bash
# Install dependencies
composer install
npm install

# Environment setup
cp .env.example .env
php artisan key:generate

# Database migration
php artisan migrate

# Start development servers
npm run dev
php artisan serve
```

#### Development Workflow
```bash
# Start all services (server, queue, logs, vite)
npm run dev

# Linting dan formatting
npm run lint
npm run format

# Testing
npm run test
```

---

## Database Design

### Entity Relationship Diagram

```
┌─────────────────┐       ┌─────────────────────┐       ┌─────────────────┐
│      users      │       │   room_bookings      │       │     rooms       │
├─────────────────┤       ├─────────────────────┤       ├─────────────────┤
│ id (PK)         │◄──────┤ booked_by (FK)       │──────►│ id (PK)         │
│ name            │       │ id (PK)              │       │ room_code       │
│ email           │       │ room_id (FK)         │       │ capacity        │
│ password        │       │ employee_id (FK)     │       │ status          │
│ ...             │       │ guest_count          │       │ created_at      │
└─────────────────┘       │ start_time           │       │ updated_at      │
                          │ end_time             │       └─────────────────┘
                          │ purpose              │
                          │ created_at           │       ┌─────────────────┐
                          │ updated_at           │       │    employees     │
                          └─────────────────────┘       ├─────────────────┤
                               │                      │ id (PK)         │
                               │                      │ name            │
                               │                      │ department      │
                               │                      │ status          │
                               │                      │ created_at      │
                               │                      │ updated_at      │
                               │                      └─────────────────┘
                               │
                               └─────────────────────┘
```

### Detail Tabel

#### `users`
Tabel untuk menyimpan data pengguna sistem (autentikasi).

| Kolom | Tipe | Constraint | Deskripsi |
|-------|------|------------|-----------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | Unique identifier |
| name | VARCHAR(255) | NOT NULL | Nama lengkap pengguna |
| email | VARCHAR(255) | UNIQUE, NOT NULL | Email pengguna |
| password | VARCHAR(255) | NOT NULL | Password terenkripsi |
| created_at | TIMESTAMP | | Waktu pembuatan record |
| updated_at | TIMESTAMP | | Waktu update record |

#### `rooms`
Tabel untuk menyimpan data ruangan.

| Kolom | Tipe | Constraint | Deskripsi |
|-------|------|------------|-----------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | Unique identifier |
| room_code | VARCHAR(50) | UNIQUE, NOT NULL | Kode unik ruangan |
| capacity | INTEGER | NOT NULL, MIN:1, MAX:1000 | Kapasitas maksimal orang |
| status | ENUM | NOT NULL, DEFAULT: 'available' | Status ruangan |
| created_at | TIMESTAMP | | Waktu pembuatan record |
| updated_at | TIMESTAMP | | Waktu update record |

**Enum Status:**
- `available`: Ruangan tersedia
- `occupied`: Ruangan sedang digunakan
- `maintenance`: Ruangan dalam perawatan
- `reserved`: Ruangan sudah direservasi

#### `employees`
Tabel untuk menyimpan data karyawan.

| Kolom | Tipe | Constraint | Deskripsi |
|-------|------|------------|-----------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | Unique identifier |
| name | VARCHAR(255) | NOT NULL | Nama lengkap karyawan |
| department | ENUM | NOT NULL | Departemen karyawan |
| status | VARCHAR(50) | NOT NULL, DEFAULT: 'active' | Status karyawan |
| created_at | TIMESTAMP | | Waktu pembuatan record |
| updated_at | TIMESTAMP | | Waktu update record |

**Enum Department:**
- `HR`: Human Resources
- `FINANCE`: Finance
- `PRODUCTION`: Production  
- `OPERATIONAL`: Operational
- `SAFETY`: Safety

#### `room_bookings`
Tabel untuk menyimpan data pemesanan ruangan.

| Kolom | Tipe | Constraint | Deskripsi |
|-------|------|------------|-----------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | Unique identifier |
| room_id | BIGINT | FOREIGN KEY (rooms.id), ON DELETE CASCADE | ID ruangan |
| employee_id | BIGINT | FOREIGN KEY (employees.id), ON DELETE SET NULL | ID karyawan (opsional) |
| guest_count | INTEGER | NOT NULL, MIN:1 | Jumlah tamu |
| start_time | DATETIME | NOT NULL | Waktu mulai booking |
| end_time | DATETIME | NOT NULL | Waktu selesai booking |
| purpose | TEXT | | Tujuan pemesanan |
| booked_by | BIGINT | FOREIGN KEY (users.id), ON DELETE CASCADE | ID user yang memesan |
| created_at | TIMESTAMP | | Waktu pembuatan record |
| updated_at | TIMESTAMP | | Waktu update record |

### Relasi Antar Tabel

1. **users → room_bookings (1:N)**
   - Satu user bisa memiliki banyak booking
   - `booked_by` field dalam `room_bookings` mengacu ke `users.id`

2. **rooms → room_bookings (1:N)**
   - Satu ruangan bisa memiliki banyak booking
   - `room_id` field dalam `room_bookings` mengacu ke `rooms.id`

3. **employees → room_bookings (1:N)**
   - Satu karyawan bisa memiliki banyak booking
   - `employee_id` field dalam `room_bookings` mengacu ke `employees.id`

### Business Rules & Constraints

1. **Room Availability**
   - Ruangan tidak dapat di-booking jika status bukan 'available'
   - Validasi kapasitas: `guest_count` tidak boleh melebihi `room.capacity`

2. **Booking Conflict Prevention**
   - Sistem mendeteksi konflik waktu booking dengan metode `forDateRange()`
   - Booking baru ditolak jika ada overlap dengan booking yang sudah ada

3. **Cascading Deletes**
   - Jika ruangan dihapus, semua booking terkait juga dihapus
   - Jika user dihapus, semua booking yang dibuatnya juga dihapus

---

## Fitur Room Management

### Overview

Fitur Room Management menyediakan fungsionalitas lengkap untuk mengelola data ruangan dalam sistem, termasuk CRUD operations, filtering, searching, dan status management.

### CRUD Operations

#### Create Room
- **Endpoint**: `POST /rooms`
- **Controller**: `RoomController::store()`
- **Validasi**:
  ```php
  'room_code' => 'required|string|max:50|unique:rooms,room_code'
  'capacity' => 'required|integer|min:1|max:1000'
  'status' => 'required|in:available,occupied,maintenance,reserved'
  ```

#### Read Room
- **List Rooms**: `GET /rooms` dengan pagination
- **View Room**: `GET /rooms/{id}`
- **Loading**: Rooms dengan relasi active bookings

#### Update Room
- **Endpoint**: `PUT /rooms/{id}`
- **Controller**: `RoomController::update()`
- **Validasi**: Sama dengan create, dengan pengecualian unique rule untuk current room

#### Delete Room
- **Endpoint**: `DELETE /rooms/{id}`
- **Business Rule**: Ruangan tidak dapat dihapus jika memiliki active bookings

### Fitur Pencarian & Filter

#### Search Options
1. **By Room Code**: Pencarian berdasarkan kode ruangan
   ```php
   $query->where('room_code', 'like', '%' . $request->search . '%');
   ```

2. **By Status**: Filter berdasarkan status ruangan
   ```php
   $query->where('status', $request->status);
   ```

3. **By Capacity**: Filter berdasarkan kapasitas minimum
   ```php
   $query->where('capacity', '>=', $request->min_capacity);
   ```

#### Implementation Details
- **Pagination**: 10 items per page (configurable)
- **Query Preservation**: Filter state maintained across pagination
- **Real-time Search**: Implemented dengan debounce di frontend

### Status Management

#### Available Statuses
| Status | Label | Color | Description |
|--------|-------|-------|-------------|
| available | Available | Green | Ruangan tersedia untuk booking |
| occupied | Occupied | Red | Ruangan sedang digunakan |
| maintenance | Maintenance | Orange | Ruangan dalam perawatan |
| reserved | Reserved | Yellow | Ruangan sudah direservasi |

#### Status-based Logic
```php
public function isAvailable(): bool
{
    return $this->status === 'available' && $this->activeBookings()->count() === 0;
}
```

### Frontend Implementation (React + Mantine)

#### Room List Component
- **File**: `resources/js/pages/rooms/index.tsx`
- **Features**:
  - Responsive table dengan action buttons
  - Real-time search dengan debouncing
  - Multi-filter support (status, capacity)
  - Pagination dengan state preservation
  - Quick actions (view, edit, book, delete)

#### Room Form Component
- **Files**: `create.tsx`, `edit.tsx`
- **Features**:
  - Form validation dengan Mantine Form
  - Real-time validation feedback
  - Status dropdown dengan color coding
  - Capacity input dengan min/max validation

#### Room Detail Component
- **File**: `resources/js/pages/rooms/show.tsx`
- **Features**:
  - Room information card dengan icons
  - Recent bookings table
  - Quick action buttons
  - Status badge dengan appropriate colors

### API Endpoints

| Method | Endpoint | Description | Middleware |
|--------|----------|-------------|------------|
| GET | `/rooms` | List rooms dengan filter | auth, verified |
| GET | `/rooms/create` | Show create form | auth, verified |
| POST | `/rooms` | Store new room | auth, verified |
| GET | `/rooms/{id}` | Show room details | auth, verified |
| GET | `/rooms/{id}/edit` | Show edit form | auth, verified |
| PUT | `/rooms/{id}` | Update room | auth, verified |
| DELETE | `/rooms/{id}` | Delete room | auth, verified |

---

## Fitur Room Booking

### Overview

Fitur Room Booking menyediakan sistem pemesanan ruangan yang komprehensif dengan validasi real-time, conflict detection, dan integrasi dengan data karyawan.

### Booking Flow

#### 1. Initiate Booking
- **Endpoint**: `GET /rooms/{room}/book`
- **Controller**: `RoomBookingController::create()`
- **Data Loaded**:
  - Room details dengan existing bookings
  - Active employees list
  - Room availability status

#### 2. Real-time Availability Check
- **Endpoint**: `GET /rooms/{room}/availability`
- **Implementation**: JavaScript AJAX call dengan parameter datetime
- **Response**:
  ```json
  {
    "available": boolean,
    "conflicts": number
  }
  ```

#### 3. Submit Booking
- **Endpoint**: `POST /rooms/{room}/book`
- **Controller**: `RoomBookingController::store()`
- **Validations**:
  ```php
  'employee_id' => 'nullable|exists:employees,id'
  'guest_count' => 'required|integer|min:1|max:' . $room->capacity
  'start_time' => 'required|date|after:now'
  'end_time' => 'required|date|after:start_time'
  'purpose' => 'nullable|string|max:500'
  ```

### Conflict Detection Algorithm

Sistem menggunakan metode `forDateRange()` untuk mendeteksi overlapping bookings:

```php
public function scopeForDateRange($query, $startDate, $endDate)
{
    return $query->where(function ($q) use ($startDate, $endDate) {
        $q->whereBetween('start_time', [$startDate, $endDate])
          ->orWhereBetween('end_time', [$startDate, $endDate])
          ->orWhere(function ($subQ) use ($startDate, $endDate) {
              $subQ->where('start_time', '<=', $startDate)
                   ->where('end_time', '>=', $endDate);
          });
    });
}
```

#### Scenarios Covered:
1. **New booking starts during existing booking**
2. **New booking ends during existing booking**
3. **New booking completely overlaps existing booking**
4. **Existing booking completely overlaps new booking**

### Business Rules & Validations

#### Time-based Rules
- **Future Bookings Only**: `start_time` harus setelah waktu current
- **Duration Validation**: `end_time` harus setelah `start_time`
- **Real-time Validation**: Availability check sebelum submit

#### Capacity Rules
- **Maximum Guests**: `guest_count` tidak boleh melebihi room capacity
- **Minimum Guests**: Setidaknya 1 guest required

#### Status Rules
- **Room Status**: Hanya room dengan status 'available' yang dapat di-booking
- **Employee Status**: Hanya karyawan dengan status 'active' yang dapat dipilih

### Frontend Implementation

#### Booking Form Component
- **File**: `resources/js/pages/rooms/book.tsx`
- **Features**:
  - Real-time availability checking dengan visual feedback
  - DateTime pickers dengan dependency validation
  - Employee selection dengan department display
  - Guest count validation dengan room capacity limit
  - Purpose field dengan character limit

#### User Experience Flow
1. **Initial State**: Form disabled hingga room data loaded
2. **Date Selection**: Automatic availability check ketika tanggal dipilih
3. **Visual Feedback**: 
   - Green alert untuk room available
   - Red alert untuk conflicts
   - Blue loading state untuk checking
4. **Submit Prevention**: Button disabled jika room tidak available

#### State Management
```typescript
const [availability, setAvailability] = useState<{
    available: boolean;
    checking: boolean;
    error?: string;
}>({ available: false, checking: false });
```

### Booking Management

#### View Bookings
- **Location**: Room detail page
- **Features**:
  - Recent bookings table (20 latest)
  - Employee information dengan department
  - Booking details (times, purpose, guest count)
  - Cancel booking action

#### Cancel Booking
- **Endpoint**: `DELETE /bookings/{booking}`
- **Permission**: User dapat cancel booking yang dibuatnya sendiri
- **Confirmation**: JavaScript confirm dialog sebelum delete

### API Responses

#### Success Responses
- **Create**: Redirect ke room detail dengan success message
- **Delete**: Redirect dengan success message
- **Check Availability**: JSON response dengan availability status

#### Error Handling
- **Validation Errors**: Form error display
- **Conflict Errors**: Error message pada availability check
- **Permission Errors**: Laravel authorization messages

---

## Fitur Employee Management

### Overview

Fitur Employee Management menyediakan sistem komprehensif untuk mengelola data karyawan, termasuk informasi personal, department assignments, dan status tracking.

### CRUD Operations

#### Create Employee
- **Endpoint**: `POST /employees`
- **Controller**: `EmployeeController::store()`
- **Validations**:
  ```php
  'name' => 'required|string|max:255'
  'department' => 'required|in:HR,FINANCE,PRODUCTION,OPERATIONAL,SAFETY'
  'status' => 'required|string|max:50'
  ```

#### Read Employee
- **List Employees**: `GET /employees` dengan pagination dan filtering
- **View Employee**: `GET /employees/{id}` dengan detail informasi

#### Update Employee
- **Endpoint**: `PUT /employees/{id}`
- **Controller**: `EmployeeController::update()`
- **Business Rules**: Status changes dapat mempengaruhi booking eligibility

#### Delete Employee
- **Endpoint**: `DELETE /employees/{id}`
- **Cascade Effect**: Existing bookings dengan `employee_id` di-set ke NULL

### Department Management

#### Supported Departments
| Department Code | Label | Color | Description |
|-----------------|-------|-------|-------------|
| HR | Human Resources | Blue | Manajemen SDM |
| FINANCE | Finance | Green | Keuangan & Akuntansi |
| PRODUCTION | Production | Orange | Produksi & Manufacturing |
| OPERATIONAL | Operational | Purple | Operasional & Logistik |
| SAFETY | Safety | Red | K3 & Safety Management |

#### Department Implementation
```php
public static function getDepartments(): array
{
    return [
        'HR' => 'Human Resources',
        'FINANCE' => 'Finance',
        'PRODUCTION' => 'Production',
        'OPERATIONAL' => 'Operational',
        'SAFETY' => 'Safety',
    ];
}
```

### Employee Status Tracking

#### Status Types
- **active**: Karyawan aktif, dapat melakukan booking
- **inactive**: Karyawan non-aktif, tidak dapat melakukan booking
- **on_leave**: Karyawan sedang cuti, temporarily inactive
- **terminated**: Karyawan berhenti, permanently inactive

#### Status-based Business Logic
```php
// Filter untuk booking form
$employees = Employee::where('status', 'active')->get();
```

### Search & Filter Implementation

#### Filter Options
1. **By Name**: Search berdasarkan nama karyawan
   ```php
   $query->where('name', 'like', '%' . $request->search . '%');
   ```

2. **By Department**: Filter berdasarkan department
   ```php
   $query->where('department', $request->department);
   ```

3. **By Status**: Filter berdasarkan status employment
   ```php
   $query->where('status', $request->status);
   ```

#### Frontend Filtering
- **Component**: `resources/js/pages/employees/index.tsx`
- **Features**:
  - Real-time search dengan debouncing
  - Multi-select filters
  - Pagination dengan state preservation
  - Color-coded badges untuk department & status

### Frontend Implementation

#### Employee List Component
- **Features**:
  - Responsive table dengan sorting
  - Department badges dengan color coding
  - Status badges dengan appropriate colors
  - Action buttons untuk view, edit, delete
  - Bulk actions support (future feature)

#### Employee Form Component
- **Files**: `create.tsx`, `edit.tsx`
- **Features**:
  - Dropdown department dengan color preview
  - Status dropdown dengan validation
  - Real-time form validation
  - Auto-save draft (future feature)

#### Employee Detail Component
- **File**: `resources/js/pages/employees/show.tsx`
- **Features**:
  - Employee information card
  - Booking history integration
  - Performance metrics (future feature)

### Integration dengan Room Booking

#### Booking Eligibility
- Hanya karyawan dengan status `active` yang dapat dipilih dalam booking form
- Employee information ditampilkan dalam booking confirmation
- Booking history dapat di-view dari employee detail page

#### Data Consistency
- Employee name changes automatically reflected in existing bookings
- Department changes preserved for historical accuracy
- Soft delete implementation untuk maintain data integrity

### API Endpoints

| Method | Endpoint | Description | Middleware |
|--------|----------|-------------|------------|
| GET | `/employees` | List employees dengan filter | auth, verified |
| GET | `/employees/create` | Show create form | auth, verified |
| POST | `/employees` | Store new employee | auth, verified |
| GET | `/employees/{id}` | Show employee details | auth, verified |
| GET | `/employees/{id}/edit` | Show edit form | auth, verified |
| PUT | `/employees/{id}` | Update employee | auth, verified |
| DELETE | `/employees/{id}` | Delete employee | auth, verified |

---

## User Interface

### Design System

Sistem menggunakan **Mantine UI v8.3.13** sebagai design system utama dengan integrasi **Tailwind CSS 4.0** untuk custom styling.

#### Component Architecture
- **Base Components**: Mantine UI components
- **Layout Components**: Custom layout dengan Inertia.js
- **Feature Components**: Business logic components
- **Form Components**: Enhanced Mantine forms

### Layout Structure

#### App Layout
- **File**: `resources/js/layouts/app-layout.tsx`
- **Features**:
  - Breadcrumb navigation
  - Responsive sidebar navigation
  - Header dengan user profile
  - Footer dengan system information

#### Breadcrumb System
```typescript
const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Rooms',
        href: '/rooms',
    },
    {
        title: 'Book Room',
        href: `/rooms/book`,
    },
];
```

### Responsive Design

#### Breakpoints
- **Mobile**: < 768px
- **Tablet**: 768px - 1024px  
- **Desktop**: > 1024px

#### Implementation Strategies
- **Fluid Layouts**: Menggunakan Mantine Grid system
- **Responsive Tables**: Horizontal scroll pada mobile
- **Mobile-first**: Prioritas user experience pada mobile devices

### Component Library

#### Core Components
1. **Data Tables**: Enhanced dengan sorting, filtering, pagination
2. **Forms**: Real-time validation dengan visual feedback
3. **Cards**: Information display dengan consistent styling
4. **Modals**: Confirmation dialogs dan detail views
5. **Notifications**: Success/error messages dengan auto-dismiss

#### Custom Components
```typescript
// Status Badge Component
const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
        available: 'green',
        occupied: 'red',
        maintenance: 'orange',
        reserved: 'yellow',
    };
    return colors[status] || 'gray';
};
```

### User Experience Flow

#### Navigation Patterns
- **Dashboard**: Central hub dengan quick actions
- **Module Navigation**: Clear separation antar features
- **Breadcrumbs**: Clear path indication
- **Quick Actions**: Context-sensitive action buttons

#### Form Interactions
1. **Progressive Disclosure**: Form fields berdasarkan user input
2. **Real-time Validation**: Immediate feedback
3. **Auto-save**: Draft untuk complex forms (future)
4. **Confirmation**: Critical actions memerlukan konfirmasi

#### Data Display Patterns
- **Tables**: Untuk list views dengan sorting/filtering
- **Cards**: Untuk detail views
- **Badges**: Untuk status dan categorization
- **Modals**: Untuk forms dan confirmations

### Accessibility

#### WCAG 2.1 Compliance
- **Semantic HTML**: Proper heading structure
- **Keyboard Navigation**: Full keyboard accessibility
- **Screen Reader Support**: Proper ARIA labels
- **Color Contrast**: Minimum 4.5:1 ratio

#### Implementation
```typescript
// Accessible form field example
<TextInput
    label="Room Code"
    placeholder="Enter room code"
    value={data.room_code}
    onChange={(e) => setData('room_code', e.currentTarget.value)}
    error={errors.room_code}
    aria-label="Room code input"
    required
/>
```

### Performance Optimization

#### Frontend Optimizations
- **Code Splitting**: Route-based code splitting
- **Lazy Loading**: Components dan data loaded on-demand
- **Caching**: Browser caching untuk static assets
- **Bundle Optimization**: Tree shaking dan minification

#### Backend Optimizations
- **Eager Loading**: Relationships loaded dengan `with()`
- **Query Optimization**: Efficient database queries
- **Pagination**: Large datasets loaded in chunks
- **Caching**: Query results caching (future)

### Theme & Branding

#### Color Scheme
- **Primary Color**: Blue (#339af0)
- **Success Color**: Green (#51cf66)
- **Warning Color**: Orange (#ff922b)
- **Danger Color**: Red (#ff6b6b)
- **Neutral Colors**: Various grays untuk text/background

#### Typography
- **Font Family**: Inter (system font stack)
- **Font Sizes**: Scale-based sizing system
- **Line Heights**: Proper readability ratios
- **Font Weights**: Hierarchy through weight variations

---

## Security & Validation

### Authentication System

#### Laravel Fortify Integration
Sistem menggunakan **Laravel Fortify v1.30** untuk autentikasi yang robust:

```php
// Fortify Features
Features::registration(),
Features::resetPasswords(),
Features::emailVerification(),
Features::updateProfileInformation(),
Features::updatePasswords(),
Features::twoFactorAuthentication(),
```

#### Authentication Middleware
```php
// Applied pada semua routes
Route::middleware(['auth', 'verified'])->group(function () {
    Route::resource('employees', EmployeeController::class);
    Route::resource('rooms', RoomController::class);
    // Room booking routes
    Route::get('rooms/{room}/book', [RoomBookingController::class, 'create']);
    Route::post('rooms/{room}/book', [RoomBookingController::class, 'store']);
});
```

### Authorization & Permissions

#### Role-based Access Control
- **Authentication Required**: Semua routes memerlukan login
- **Email Verification**: Required untuk akses fitur lengkap
- **Resource-based Authorization**: Users hanya dapat manage booking yang mereka buat

#### Implementation Example
```php
// Booking ownership check
public function destroy(RoomBooking $roomBooking)
{
    if ($roomBooking->booked_by !== auth()->id()) {
        abort(403, 'Unauthorized action.');
    }
    
    $roomBooking->delete();
    return redirect()->back()->with('success', 'Booking cancelled.');
}
```

### Input Validation

#### Server-side Validation

##### Room Validation
```php
$validator = Validator::make($request->all(), [
    'room_code' => 'required|string|max:50|unique:rooms,room_code,' . $room->id,
    'capacity' => 'required|integer|min:1|max:1000',
    'status' => 'required|in:available,occupied,maintenance,reserved',
]);
```

##### Booking Validation
```php
$validator = Validator::make($request->all(), [
    'employee_id' => 'nullable|exists:employees,id',
    'guest_count' => 'required|integer|min:1|max:' . $room->capacity,
    'start_time' => 'required|date|after:now',
    'end_time' => 'required|date|after:start_time',
    'purpose' => 'nullable|string|max:500',
]);
```

##### Employee Validation
```php
$validator = Validator::make($request->all(), [
    'name' => 'required|string|max:255',
    'department' => 'required|in:HR,FINANCE,PRODUCTION,OPERATIONAL,SAFETY',
    'status' => 'required|string|max:50',
]);
```

#### Frontend Validation

##### Form Validation with Mantine
```typescript
const { data, setData, post, processing, errors, reset } = useForm({
    room_code: '',
    capacity: '',
    status: 'available',
});

// Real-time validation
<NumberInput
    label="Capacity"
    value={data.capacity}
    onChange={(value) => setData('capacity', value as string)}
    error={errors.capacity}
    min={1}
    max={1000}
    required
/>
```

### Business Logic Validation

#### Room Availability Check
```php
// Conflict detection
$conflictingBookings = $room->bookings()
    ->forDateRange($request->start_time, $request->end_time)
    ->count();

if ($conflictingBookings > 0) {
    return redirect()->back()
        ->with('error', 'Room is already booked for this time period.')
        ->withInput();
}
```

#### Capacity Validation
```php
// Guest count tidak boleh melebihi room capacity
'guest_count' => 'required|integer|min:1|max:' . $room->capacity
```

#### Status-based Logic
```php
// Room deletion prevention
$activeBookings = $room->activeBookings()->count();
if ($activeBookings > 0) {
    return redirect()->route('rooms.index')
        ->with('error', 'Cannot delete room with active bookings.');
}
```

### Data Integrity

#### Database Constraints
- **Foreign Keys**: ON DELETE CASCADE/SET NULL
- **Unique Constraints**: Room codes, user emails
- **Check Constraints**: Positive values untuk capacity dan counts

#### Application-level Constraints
- **Soft Deletes**: Untuk maintain data integrity
- **Audit Trail**: Created_at/updated_at timestamps
- **Data Validation**: Comprehensive validation layers

### XSS & CSRF Protection

#### XSS Prevention
- **Auto-escaping**: Laravel auto-escapes output
- **Input Sanitization**: Form inputs sanitized
- **Content Security Policy**: CSP headers (future)

#### CSRF Protection
```php
// Laravel built-in CSRF protection
@csrf token dalam forms
```

### API Security

#### Rate Limiting
```php
// Laravel rate limiting untuk API endpoints
Route::middleware(['throttle:60,1'])->group(function () {
    // API routes
});
```

#### Input Sanitization
```php
// Sanitize input sebelum processing
$request->merge([
    'purpose' => strip_tags($request->purpose),
    'name' => htmlspecialchars($request->name),
]);
```

### Error Handling & Logging

#### Validation Error Handling
```php
if ($validator->fails()) {
    return redirect()->back()
        ->withErrors($validator)
        ->withInput();
}
```

#### Exception Handling
- **Global Handler**: Laravel exception handler
- **Logging**: Error logging dengan context
- **User-friendly Messages**: Sanitized error messages untuk users

#### Logging Implementation
```php
// Custom logging
use Illuminate\Support\Facades\Log;

Log::info('Room booking created', [
    'room_id' => $room->id,
    'user_id' => auth()->id(),
    'booking_id' => $booking->id,
]);
```

### Performance & Scalability

#### Query Optimization
```php
// Eager loading untuk prevent N+1 queries
Room::with(['bookings' => function ($query) {
    $query->where('start_time', '<=', now())
          ->where('end_time', '>=', now());
}])->paginate();
```

#### Caching Strategy
- **Application Cache**: Query results caching (future)
- **Browser Cache**: Static assets caching
- **Database Indexing**: Optimized query performance

---

## Panduan Deployment & Maintenance

### Environment Configuration

#### Production Environment
```bash
# Environment variables
APP_ENV=production
APP_DEBUG=false
APP_URL=https://yourdomain.com

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=laravel
DB_USERNAME=username
DB_PASSWORD=password
```

### Deployment Commands

#### Standard Deployment
```bash
# Pull latest code
git pull origin main

# Install dependencies
composer install --no-dev --optimize-autoloader
npm ci

# Optimize application
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Run migrations
php artisan migrate --force

# Build assets
npm run build

# Clear cache
php artisan cache:clear
php artisan queue:restart
```

### Monitoring & Maintenance

#### Log Monitoring
```bash
# View application logs
php artisan log:watch

# View error logs
tail -f storage/logs/laravel.log
```

#### Database Maintenance
```bash
# Backup database
php artisan db:backup

# Optimize database
php artisan db:optimize
```

---

## Frequently Asked Questions (FAQ)

### Q: Bagaimana cara menambahkan departemen baru?
**A**: Tambahkan enum value di migration `create_employees_table.php` dan update `getDepartments()` method di `Employee.php` model.

### Q: Apakah sistem mendukung timezone berbeda?
**A**: Ya, konfigurasi timezone di `config/app.php` dan gunakan Carbon untuk timezone-aware datetime handling.

### Q: Bagaimana cara export data booking?
**A**: Fitur export dapat ditambahkan dengan Laravel Excel package untuk export ke CSV/Excel.

### Q: Apakah sistem support multiple languages?
**A**: Belum, namun dapat ditambahkan dengan Laravel localization packages.

---

## Future Enhancements

### Planned Features
1. **Calendar Integration**: Google Calendar/Outlook sync
2. **Recurring Bookings**: Booking berulang (weekly/monthly)
3. **Mobile App**: React Native mobile application
4. **Advanced Reporting**: Analytics dan reporting dashboard
5. **Notification System**: Email/SMS notifications untuk booking reminders
6. **Multi-location Support**: Support untuk multiple office locations
7. **API Integration**: REST API untuk third-party integrations
8. **Audit Logging**: Comprehensive audit trail untuk compliance

### Technical Improvements
1. **Microservices Architecture**: Service separation untuk scalability
2. **Real-time Updates**: WebSocket implementation untuk live updates
3. **Advanced Search**: Elasticsearch untuk advanced search capabilities
4. **Performance Monitoring**: APM tools integration
5. **Automated Testing**: Comprehensive test suite dengan CI/CD

---

## Support & Contact

Untuk pertanyaan teknis atau support, silakan hubungi:
- **Technical Support**: support@example.com
- **Documentation**: docs.example.com
- **Issue Tracking**: GitHub repository issues

---

*Dokumentasi ini dibuat pada Januari 2026 dan akan diupdate secara berkala sesuai dengan perkembangan sistem.*
