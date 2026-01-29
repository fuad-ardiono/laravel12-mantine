import { Head, Link, router } from '@inertiajs/react';
import {
    Table,
    Badge,
    Button,
    TextInput,
    Select,
    NumberInput,
    Group,
    Pagination,
    Container,
    Stack,
    Title,
    ActionIcon,
    Text,
    Flex,
} from '@mantine/core';
import { IconSearch, IconEdit, IconTrash, IconEye, IconPlus, IconDoorEnter } from '@tabler/icons-react';
import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface Room {
    id: number;
    room_code: string;
    capacity: number;
    status: string;
    created_at: string;
    updated_at: string;
    active_bookings?: number;
}

interface RoomsIndexProps {
    rooms: {
        data: Room[];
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
    statuses: Record<string, string>;
    filters: {
        search?: string;
        status?: string;
        min_capacity?: number;
        per_page?: number;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Rooms',
        href: '/rooms',
    },
];

const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
        available: 'green',
        occupied: 'red',
        maintenance: 'orange',
        reserved: 'yellow',
    };
    return colors[status] || 'gray';
};

export default function RoomsIndex({ rooms, statuses, filters }: RoomsIndexProps) {
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || '');
    const [minCapacity, setMinCapacity] = useState(filters.min_capacity || '');

    const handleSearch = () => {
        router.get(
            '/rooms',
            {
                search: searchTerm,
                status: selectedStatus,
                min_capacity: minCapacity,
                per_page: filters.per_page,
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this room?')) {
            router.delete(`/rooms/${id}`, {
                preserveScroll: true,
            });
        }
    };

    const handlePageChange = (page: number) => {
        router.get(
            '/rooms',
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
            <Head title="Rooms" />
            <Container size="xl" p={20}>
                <Stack gap="md">
                    <Flex justify="space-between" align="center">
                        <Title order={2}>Rooms</Title>
                        <Button
                            component={Link}
                            href="/rooms/create"
                            leftSection={<IconPlus size={14} />}
                        >
                            Add Room
                        </Button>
                    </Flex>

                    <Group>
                        <TextInput
                            placeholder="Search rooms..."
                            value={searchTerm}
                            onChange={(event) => setSearchTerm(event.currentTarget.value)}
                            leftSection={<IconSearch size={16} />}
                            style={{ flex: 1 }}
                        />
                        <Select
                            placeholder="Status"
                            clearable
                            allowDeselect
                            value={selectedStatus}
                            onChange={setSelectedStatus}
                            data={Object.entries(statuses).map(([key, value]) => ({
                                value: key,
                                label: value,
                            }))}
                            style={{ width: 150 }}
                        />
                        <NumberInput
                            placeholder="Min Capacity"
                            min={1}
                            value={minCapacity}
                            onChange={(value) => setMinCapacity(value as string)}
                            style={{ width: 120 }}
                        />
                        <Button onClick={handleSearch}>Search</Button>
                    </Group>

                    <Table striped highlightOnHover>
                        <Table.Thead>
                            <Table.Tr>
                                <Table.Th>Room Code</Table.Th>
                                <Table.Th>Capacity</Table.Th>
                                <Table.Th>Status</Table.Th>
                                <Table.Th>Active Bookings</Table.Th>
                                <Table.Th>Created At</Table.Th>
                                <Table.Th>Actions</Table.Th>
                            </Table.Tr>
                        </Table.Thead>
                        <Table.Tbody>
                            {rooms.data.map((room) => (
                                <Table.Tr key={room.id}>
                                    <Table.Td>
                                        <Group gap="xs">
                                            <IconDoorEnter size={16} />
                                            {room.room_code}
                                        </Group>
                                    </Table.Td>
                                    <Table.Td>{room.capacity} persons</Table.Td>
                                    <Table.Td>
                                        <Badge color={getStatusColor(room.status)}>
                                            {statuses[room.status] || room.status}
                                        </Badge>
                                    </Table.Td>
                                    <Table.Td>
                                        <Badge color={room.active_bookings ? 'red' : 'green'}>
                                            {room.active_bookings || 0} active
                                        </Badge>
                                    </Table.Td>
                                    <Table.Td>{new Date(room.created_at).toLocaleDateString()}</Table.Td>
                                    <Table.Td>
                                        <Group gap="xs">
                                            <ActionIcon
                                                variant="subtle"
                                                color="blue"
                                                component={Link}
                                                href={`/rooms/${room.id}`}
                                            >
                                                <IconEye size={16} />
                                            </ActionIcon>
                                            <ActionIcon
                                                variant="subtle"
                                                color="orange"
                                                component={Link}
                                                href={`/rooms/${room.id}/edit`}
                                            >
                                                <IconEdit size={16} />
                                            </ActionIcon>
                                            <ActionIcon
                                                variant="subtle"
                                                color="green"
                                                component={Link}
                                                href={`/rooms/${room.id}/book`}
                                            >
                                                <IconPlus size={16} />
                                            </ActionIcon>
                                            <ActionIcon
                                                variant="subtle"
                                                color="red"
                                                onClick={() => handleDelete(room.id)}
                                            >
                                                <IconTrash size={16} />
                                            </ActionIcon>
                                        </Group>
                                    </Table.Td>
                                </Table.Tr>
                            ))}
                        </Table.Tbody>
                    </Table>

                    {rooms.data.length === 0 && (
                        <Text ta="center" c="dimmed" py="md">
                            No rooms found.
                        </Text>
                    )}

                    <Flex justify="center">
                        <Pagination
                            total={rooms.last_page}
                            value={rooms.current_page}
                            onChange={handlePageChange}
                        />
                    </Flex>
                </Stack>
            </Container>
        </AppLayout>
    );
}
