import { Head, Link, router } from '@inertiajs/react';
import {
    Container,
    Stack,
    Title,
    Badge,
    Button,
    Group,
    Text,
    Card,
    Table,
    ActionIcon,
    Flex,
} from '@mantine/core';
import { IconArrowLeft, IconEdit, IconTrash, IconPlus, IconDoorEnter, IconUsers, IconCalendar } from '@tabler/icons-react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface Employee {
    id: number;
    name: string;
    department: string;
}

interface User {
    id: number;
    name: string;
}

interface RoomBooking {
    id: number;
    room_id: number;
    employee_id: number | null;
    guest_count: number;
    start_time: string;
    end_time: string;
    purpose: string | null;
    booked_by: number;
    created_at: string;
    employee?: Employee;
    bookedBy?: User;
}

interface Room {
    id: number;
    room_code: string;
    capacity: number;
    status: string;
    created_at: string;
    updated_at: string;
    bookings: RoomBooking[];
}

interface RoomsShowProps {
    room: Room;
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

export default function RoomsShow({ room }: RoomsShowProps) {
    const handleDeleteBooking = (bookingId: number) => {
        if (confirm('Are you sure you want to cancel this booking?')) {
            router.delete(`/bookings/${bookingId}`, {
                preserveScroll: true,
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Room ${room.room_code}`} />
            <Container size="xl" p={20}>
                <Stack gap="md">
                    <Group>
                        <Button
                            component={Link}
                            href="/rooms"
                            variant="subtle"
                            leftSection={<IconArrowLeft size={16} />}
                        >
                            Back to Rooms
                        </Button>
                    </Group>

                    <Flex justify="space-between" align="center">
                        <Title order={2}>Room {room.room_code}</Title>
                        <Group>
                            <Button
                                component={Link}
                                href={`/rooms/${room.id}/book`}
                                leftSection={<IconPlus size={14} />}
                            >
                                Book Room
                            </Button>
                            <Button
                                component={Link}
                                href={`/rooms/${room.id}/edit`}
                                variant="outline"
                                leftSection={<IconEdit size={14} />}
                            >
                                Edit Room
                            </Button>
                        </Group>
                    </Flex>

                    <Card withBorder p="lg">
                        <Group gap="xl">
                            <Group gap="xs">
                                <IconDoorEnter size={20} />
                                <Text size="lg" fw={500}>{room.room_code}</Text>
                            </Group>
                            <Group gap="xs">
                                <IconUsers size={20} />
                                <Text>{room.capacity} persons capacity</Text>
                            </Group>
                            <Badge color={getStatusColor(room.status)} size="lg">
                                {room.status.charAt(0).toUpperCase() + room.status.slice(1)}
                            </Badge>
                        </Group>
                    </Card>

                    <Card withBorder p="lg">
                        <Title order={4} mb="md">Recent Bookings</Title>
                        {room.bookings.length > 0 ? (
                            <Table striped>
                                <Table.Thead>
                                    <Table.Tr>
                                        <Table.Th>Employee</Table.Th>
                                        <Table.Th>Guest Count</Table.Th>
                                        <Table.Th>Start Time</Table.Th>
                                        <Table.Th>End Time</Table.Th>
                                        <Table.Th>Purpose</Table.Th>
                                        <Table.Th>Booked By</Table.Th>
                                        <Table.Th>Actions</Table.Th>
                                    </Table.Tr>
                                </Table.Thead>
                                <Table.Tbody>
                                    {room.bookings.map((booking) => (
                                        <Table.Tr key={booking.id}>
                                            <Table.Td>
                                                {booking.employee?.name || 'Not specified'}
                                            </Table.Td>
                                            <Table.Td>{booking.guest_count}</Table.Td>
                                            <Table.Td>
                                                <Group gap="xs">
                                                    <IconCalendar size={14} />
                                                    {new Date(booking.start_time).toLocaleString()}
                                                </Group>
                                            </Table.Td>
                                            <Table.Td>
                                                <Group gap="xs">
                                                    <IconCalendar size={14} />
                                                    {new Date(booking.end_time).toLocaleString()}
                                                </Group>
                                            </Table.Td>
                                            <Table.Td>{booking.purpose || '-'}</Table.Td>
                                            <Table.Td>{booking.bookedBy?.name}</Table.Td>
                                            <Table.Td>
                                                <ActionIcon
                                                    variant="subtle"
                                                    color="red"
                                                    onClick={() => handleDeleteBooking(booking.id)}
                                                >
                                                    <IconTrash size={16} />
                                                </ActionIcon>
                                            </Table.Td>
                                        </Table.Tr>
                                    ))}
                                </Table.Tbody>
                            </Table>
                        ) : (
                            <Text c="dimmed" ta="center" py="md">
                                No bookings found for this room.
                            </Text>
                        )}
                    </Card>
                </Stack>
            </Container>
        </AppLayout>
    );
}
