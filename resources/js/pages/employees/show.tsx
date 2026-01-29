import { Head, Link, router } from '@inertiajs/react';
import {
    Badge,
    Button,
    Container,
    Stack,
    Title,
    Group,
    Paper,
    Grid,
    Text,
    Divider,
    Alert,
} from '@mantine/core';
import { IconArrowLeft, IconEdit, IconTrash, IconAlertCircle } from '@tabler/icons-react';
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

interface EmployeeShowProps {
    employee: Employee;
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
        title: 'Employee Details',
        href: `/employees/show`,
    },
];

const getDepartmentColor = (department: string) => {
    const colors: Record<string, string> = {
        HR: 'blue',
        FINANCE: 'green',
        PRODUCTION: 'orange',
        OPERATIONAL: 'purple',
        SAFETY: 'red',
    };
    return colors[department] || 'gray';
};

const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
        active: 'green',
        inactive: 'red',
        on_leave: 'yellow',
        terminated: 'gray',
    };
    return colors[status] || 'gray';
};

export default function EmployeeShow({ employee }: EmployeeShowProps) {
    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this employee?')) {
            router.delete(`/employees/${employee.id}`, {
                onSuccess: () => {
                    router.visit('/employees');
                },
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Employee: ${employee.name}`} />
            <Container size="md" p={20}>
                <Stack gap="lg">
                    <Group justify="space-between">
                        <Title order={2}>Employee Details</Title>
                        <Group>
                            <Button
                                variant="subtle"
                                leftSection={<IconArrowLeft size={16} />}
                                component={Link}
                                href="/employees"
                            >
                                Back to Employees
                            </Button>
                            <Button
                                component={Link}
                                href={`/employees/${employee.id}/edit`}
                                leftSection={<IconEdit size={16} />}
                            >
                                Edit Employee
                            </Button>
                            <Button
                                color="red"
                                onClick={handleDelete}
                                leftSection={<IconTrash size={16} />}
                            >
                                Delete Employee
                            </Button>
                        </Group>
                    </Group>

                    <Paper withBorder p="md" shadow="sm">
                        <Grid>
                            <Grid.Col span={{ base: 12, md: 6 }}>
                                <Stack gap="sm">
                                    <Text size="sm" c="dimmed">Name</Text>
                                    <Text size="lg" fw={500}>{employee.name}</Text>
                                </Stack>
                            </Grid.Col>
                            <Grid.Col span={{ base: 12, md: 6 }}>
                                <Stack gap="sm">
                                    <Text size="sm" c="dimmed">Department</Text>
                                    <Badge color={getDepartmentColor(employee.department)} size="md">
                                        {employee.department}
                                    </Badge>
                                </Stack>
                            </Grid.Col>
                            <Grid.Col span={{ base: 12, md: 6 }}>
                                <Stack gap="sm">
                                    <Text size="sm" c="dimmed">Status</Text>
                                    <Badge color={getStatusColor(employee.status)} size="md">
                                        {employee.status.replace('_', ' ').toUpperCase()}
                                    </Badge>
                                </Stack>
                            </Grid.Col>
                            <Grid.Col span={{ base: 12, md: 6 }}>
                                <Stack gap="sm">
                                    <Text size="sm" c="dimmed">Employee ID</Text>
                                    <Text size="lg" fw={500}>#{employee.id}</Text>
                                </Stack>
                            </Grid.Col>
                        </Grid>

                        <Divider my="md" />

                        <Grid>
                            <Grid.Col span={{ base: 12, md: 6 }}>
                                <Stack gap="sm">
                                    <Text size="sm" c="dimmed">Created At</Text>
                                    <Text size="lg">{new Date(employee.created_at).toLocaleDateString()}</Text>
                                </Stack>
                            </Grid.Col>
                            <Grid.Col span={{ base: 12, md: 6 }}>
                                <Stack gap="sm">
                                    <Text size="sm" c="dimmed">Last Updated</Text>
                                    <Text size="lg">{new Date(employee.updated_at).toLocaleDateString()}</Text>
                                </Stack>
                            </Grid.Col>
                        </Grid>
                    </Paper>

                    {employee.status === 'terminated' && (
                        <Alert
                            icon={<IconAlertCircle size={16} />}
                            title="Termination Notice"
                            color="red"
                        >
                            This employee has been terminated and is no longer active in the system.
                        </Alert>
                    )}

                    {employee.status === 'on_leave' && (
                        <Alert
                            icon={<IconAlertCircle size={16} />}
                            title="Leave Status"
                            color="yellow"
                        >
                            This employee is currently on leave.
                        </Alert>
                    )}
                </Stack>
            </Container>
        </AppLayout>
    );
}
