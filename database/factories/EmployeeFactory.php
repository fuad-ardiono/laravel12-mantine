<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Employee>
 */
class EmployeeFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $departments = ['HR', 'FINANCE', 'PRODUCTION', 'OPERATIONAL', 'SAFETY'];
        $statuses = ['active', 'inactive', 'on_leave', 'terminated'];

        return [
            'name' => fake()->name(),
            'department' => fake()->randomElement($departments),
            'status' => fake()->randomElement($statuses),
        ];
    }
}
