import { Head, Link, useForm } from '@inertiajs/react';
import {
    TextInput,
    Select,
    Button,
    Container,
    Stack,
    Title,
    Group,
    Alert,
    Paper,
    Divider,
} from '@mantine/core';
import { IconAlertCircle, IconArrowLeft } from '@tabler/icons-react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface Employee {
    id: number;
    name: string;
    department: string;
    status: string;
    created_at: string;
    updated_at: string;
}

interface EmployeeEditProps {
    employee: Employee;
    departments: Record<string, string>;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Employees',
        href: '/employees',
    },
    {
        title: 'Edit Employee',
        href: `/employees/edit`,
    },
];

export default function EmployeeEdit({ employee, departments }: EmployeeEditProps) {
    const { data, setData, put, processing, errors, reset } = useForm({
        name: employee.name,
        department: employee.department,
        status: employee.status,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/employees/${employee.id}`, {
            onSuccess: () => {
                // Handle success if needed
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Employee" />
            <Container size="md" p={20}>
                <Stack gap="lg">
                    <Group justify="space-between">
                        <Title order={2}>Edit Employee</Title>
                        <Button
                            variant="subtle"
                            leftSection={<IconArrowLeft size={16} />}
                            component={Link}
                            href="/employees"
                        >
                            Back to Employees
                        </Button>
                    </Group>

                    <Paper withBorder p="md" shadow="sm">
                        <form onSubmit={handleSubmit}>
                            <Stack gap="md">
                                {Object.keys(errors).length > 0 && (
                                    <Alert
                                        icon={<IconAlertCircle size={16} />}
                                        title="Validation Errors"
                                        color="red"
                                    >
                                        Please fix the errors below.
                                    </Alert>
                                )}

                                <TextInput
                                    label="Name"
                                    placeholder="Enter employee name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    error={errors.name}
                                    required
                                />

                                <Select
                                    label="Department"
                                    placeholder="Select department"
                                    data={Object.entries(departments).map(([key, value]) => ({
                                        value: key,
                                        label: value,
                                    }))}
                                    value={data.department}
                                    onChange={(value) => setData('department', value || '')}
                                    error={errors.department}
                                    required
                                />

                                <Select
                                    label="Status"
                                    placeholder="Select status"
                                    data={[
                                        { value: 'active', label: 'Active' },
                                        { value: 'inactive', label: 'Inactive' },
                                        { value: 'on_leave', label: 'On Leave' },
                                        { value: 'terminated', label: 'Terminated' },
                                    ]}
                                    value={data.status}
                                    onChange={(value) => setData('status', value || '')}
                                    error={errors.status}
                                    required
                                />

                                <Divider />

                                <Group justify="flex-end">
                                    <Button
                                        variant="outline"
                                        component={Link}
                                        href="/employees"
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        loading={processing}
                                    >
                                        Update Employee
                                    </Button>
                                </Group>
                            </Stack>
                        </form>
                    </Paper>
                </Stack>
            </Container>
        </AppLayout>
    );
}
