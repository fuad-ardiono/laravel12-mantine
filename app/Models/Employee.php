<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Employee extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'department',
        'status',
    ];

    protected $casts = [
        'department' => 'string',
        'status' => 'string',
    ];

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

    public function getDepartmentLabelAttribute(): string
    {
        return self::getDepartments()[$this->department] ?? $this->department;
    }
}
