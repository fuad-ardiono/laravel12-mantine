import { Head, Link, router } from '@inertiajs/react';
import {
    Table,
    Badge,
    Button,
    TextInput,
    Select,
    Group,
    Pagination,
    Container,
    Stack,
    Title,
    ActionIcon,
    Text,
    Flex,
} from '@mantine/core';
import { IconSearch, IconEdit, IconTrash, IconEye, IconPlus } from '@tabler/icons-react';
import { useState } from 'react';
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

interface EmployeesIndexProps {
    employees: {
        data: Employee[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        links: Array<{
            url: string | null;
            label: string;
            active: boolean;
        }>;
    };
    departments: Record<string, string>;
    filters: {
        search?: string;
        department?: string;
        status?: string;
        per_page?: number;
    };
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

export default function EmployeesIndex({ employees, departments, filters }: EmployeesIndexProps) {
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [selectedDepartment, setSelectedDepartment] = useState(filters.department || '');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || '');

    const handleSearch = () => {
        router.get(
            '/employees',
            {
                search: searchTerm,
                department: selectedDepartment,
                status: selectedStatus,
                per_page: filters.per_page,
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this employee?')) {
            router.delete(`/employees/${id}`, {
                preserveScroll: true,
            });
        }
    };

    const handlePageChange = (page: number) => {
        router.get(
            '/employees',
            {
                ...filters,
                page,
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Employees" />
            <Container size="xl" p={20}>
                <Stack gap="md">
                    <Flex justify="space-between" align="center">
                        <Title order={2}>Employees</Title>
                        <Button
                            component={Link}
                            href="/employees/create"
                            leftSection={<IconPlus size={14} />}
                        >
                            Add Employee
                        </Button>
                    </Flex>

                    <Group>
                        <TextInput
                            placeholder="Search employees..."
                            value={searchTerm}
                            onChange={(event) => setSearchTerm(event.currentTarget.value)}
                            leftSection={<IconSearch size={16} />}
                            style={{ flex: 1 }}
                        />
                        <Select
                            placeholder="Department"
                            clearable
                            allowDeselect
                            value={selectedDepartment}
                            onChange={setSelectedDepartment}
                            data={Object.entries(departments).map(([key, value]) => ({
                                value: key,
                                label: value,
                            }))}
                            style={{ width: 200 }}
                        />
                        <Select
                            placeholder="Status"
                            clearable
                            allowDeselect
                            value={selectedStatus}
                            onChange={setSelectedStatus}
                            data={[
                                { value: 'active', label: 'Active' },
                                { value: 'inactive', label: 'Inactive' },
                                { value: 'on_leave', label: 'On Leave' },
                                { value: 'terminated', label: 'Terminated' },
                            ]}
                            style={{ width: 150 }}
                        />
                        <Button onClick={handleSearch}>Search</Button>
                    </Group>

                    <Table striped highlightOnHover>
                        <Table.Thead>
                            <Table.Tr>
                                <Table.Th>ID</Table.Th>
                                <Table.Th>Name</Table.Th>
                                <Table.Th>Department</Table.Th>
                                <Table.Th>Status</Table.Th>
                                <Table.Th>Created At</Table.Th>
                                <Table.Th>Actions</Table.Th>
                            </Table.Tr>
                        </Table.Thead>
                        <Table.Tbody>
                            {employees.data.map((employee) => (
                                <Table.Tr key={employee.id}>
                                    <Table.Td>{employee.id}</Table.Td>
                                    <Table.Td>{employee.name}</Table.Td>
                                    <Table.Td>
                                        <Badge color={getDepartmentColor(employee.department)}>
                                            {departments[employee.department] || employee.department}
                                        </Badge>
                                    </Table.Td>
                                    <Table.Td>
                                        <Badge color={getStatusColor(employee.status)}>
                                            {employee.status.replace('_', ' ').toUpperCase()}
                                        </Badge>
                                    </Table.Td>
                                    <Table.Td>{new Date(employee.created_at).toLocaleDateString()}</Table.Td>
                                    <Table.Td>
                                        <Group gap="xs">
                                            <ActionIcon
                                                variant="subtle"
                                                color="blue"
                                                component={Link}
                                                href={`/employees/${employee.id}`}
                                            >
                                                <IconEye size={16} />
                                            </ActionIcon>
                                            <ActionIcon
                                                variant="subtle"
                                                color="orange"
                                                component={Link}
                                                href={`/employees/${employee.id}/edit`}
                                            >
                                                <IconEdit size={16} />
                                            </ActionIcon>
                                            <ActionIcon
                                                variant="subtle"
                                                color="red"
                                                onClick={() => handleDelete(employee.id)}
                                            >
                                                <IconTrash size={16} />
                                            </ActionIcon>
                                        </Group>
                                    </Table.Td>
                                </Table.Tr>
                            ))}
                        </Table.Tbody>
                    </Table>

                    {employees.data.length === 0 && (
                        <Text ta="center" c="dimmed" py="md">
                            No employees found.
                        </Text>
                    )}

                    <Flex justify="center">
                        <Pagination
                            total={employees.last_page}
                            value={employees.current_page}
                            onChange={handlePageChange}
                        />
                    </Flex>
                </Stack>
            </Container>
        </AppLayout>
    );
}
