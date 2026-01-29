import { Head, Link, useForm } from '@inertiajs/react';
import {
    Container,
    Stack,
    Title,
    Select,
    NumberInput,
    TextInput,
    Button,
    Group,
    Text,
    Card,
    Badge,
    Alert,
} from '@mantine/core';
import { DateTimePicker } from '@mantine/dates';
import { IconArrowLeft, IconAlertTriangle, IconCheck } from '@tabler/icons-react';
import { useState, useEffect, useCallback } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

import '@mantine/dates/styles.css';

interface Employee {
    id: number;
    name: string;
    department: string;
    status: string;
}

interface Room {
    id: number;
    room_code: string;
    capacity: number;
    status: string;
    bookings: Array<{
        id: number;
        start_time: string;
        end_time: string;
    }>;
}

interface RoomsBookProps {
    room: Room;
    employees: Employee[];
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
    {
        title: 'Book Room',
        href: `/rooms/book`,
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

export default function RoomsBook({ room, employees }: RoomsBookProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        employee_id: '',
        guest_count: '',
        start_time: null as Date | null,
        end_time: null as Date | null,
        purpose: '',
    });

    const [availability, setAvailability] = useState<{
        available: boolean;
        checking: boolean;
        error?: string;
    }>({ available: false, checking: false });

    const checkAvailability = useCallback(async () => {
        if (!data.start_time || !data.end_time) return;

        setAvailability({ available: false, checking: true });

        try {
            const startTime = data.start_time instanceof Date ? data.start_time : new Date(data.start_time);
            const endTime = data.end_time instanceof Date ? data.end_time : new Date(data.end_time);
            
            const response = await fetch(`/rooms/${room.id}/availability?` + new URLSearchParams({
                start_time: startTime.toISOString(),
                end_time: endTime.toISOString(),
            }));

            const result = await response.json();
            setAvailability({
                available: result.available,
                checking: false,
                error: result.available ? undefined : 'Room is already booked for this time period',
            });
        } catch (error) {
            console.log(error)
            setAvailability({
                available: false,
                checking: false,
                error: 'Failed to check availability',
            });
        }
    }, [data.start_time, data.end_time, room.id]);

    useEffect(() => {
        const checkAvailabilityWithDelay = async () => {
            if (data.start_time && data.end_time) {
                await checkAvailability();
            } else {
                setAvailability({ available: false, checking: false });
            }
        };
        
        checkAvailabilityWithDelay();
    }, [data.start_time, data.end_time, checkAvailability]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!availability.available) {
            return;
        }

        post(`/rooms/${room.id}/book`, {
            onSuccess: () => reset(),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Book ${room.room_code}`} />
            <Container size="xl" p={20}>
                <Stack gap="md">
                    <Group>
                        <Button
                            component={Link}
                            href={`/rooms/${room.id}`}
                            variant="subtle"
                            leftSection={<IconArrowLeft size={16} />}
                        >
                            Back to Room
                        </Button>
                    </Group>

                    <Title order={2}>Book Room {room.room_code}</Title>

                    <Card withBorder p="lg">
                        <Group gap="xl">
                            <Text size="lg" fw={500}>{room.room_code}</Text>
                            <Text>Capacity: {room.capacity} persons</Text>
                            <Badge color={getStatusColor(room.status)}>
                                {room.status.charAt(0).toUpperCase() + room.status.slice(1)}
                            </Badge>
                        </Group>
                    </Card>

                    <Card withBorder p="lg">
                        <form onSubmit={handleSubmit}>
                            <Stack gap="md">
                                <Select
                                    label="Employee (Optional)"
                                    placeholder="Select employee or leave blank"
                                    clearable
                                    allowDeselect
                                    value={data.employee_id}
                                    onChange={(value) => setData('employee_id', value || '')}
                                    data={employees.map((emp) => ({
                                        value: emp.id.toString(),
                                        label: `${emp.name} - ${emp.department}`,
                                    }))}
                                    error={errors.employee_id}
                                />

                                <NumberInput
                                    label="Guest Count"
                                    placeholder="Number of guests"
                                    value={data.guest_count}
                                    onChange={(value) => setData('guest_count', value as string)}
                                    error={errors.guest_count}
                                    min={1}
                                    max={room.capacity}
                                    required
                                />

                                <DateTimePicker
                                    label="Start Time"
                                    placeholder="Select start time"
                                    value={data.start_time}
                                    onChange={(value) => setData('start_time', value)}
                                    error={errors.start_time}
                                    required
                                />

                                <DateTimePicker
                                    label="End Time"
                                    placeholder="Select end time"
                                    value={data.end_time}
                                    onChange={(value) => setData('end_time', value)}
                                    error={errors.end_time}
                                    required
                                    minDate={data.start_time || undefined}
                                />

                                <TextInput
                                    label="Purpose (Optional)"
                                    placeholder="e.g., Team meeting"
                                    value={data.purpose}
                                    onChange={(e) => setData('purpose', e.currentTarget.value)}
                                    error={errors.purpose}
                                />

                                {availability.error && (
                                    <Alert
                                        icon={<IconAlertTriangle size={16} />}
                                        title="Room Not Available"
                                        color="red"
                                    >
                                        {availability.error}
                                    </Alert>
                                )}

                                {availability.available && (
                                    <Alert
                                        icon={<IconCheck size={16} />}
                                        title="Room Available"
                                        color="green"
                                    >
                                        The room is available for the selected time period.
                                    </Alert>
                                )}

                                {availability.checking && (
                                    <Alert
                                        icon={<IconAlertTriangle size={16} />}
                                        title="Checking Availability"
                                        color="blue"
                                    >
                                        Please wait while we check room availability...
                                    </Alert>
                                )}

                                <Group mt="md">
                                    <Button
                                        type="submit"
                                        loading={processing}
                                        disabled={!availability.available || availability.checking}
                                    >
                                        Book Room
                                    </Button>
                                    <Button
                                        component={Link}
                                        href={`/rooms/${room.id}`}
                                        variant="outline"
                                    >
                                        Cancel
                                    </Button>
                                </Group>
                            </Stack>
                        </form>
                    </Card>
                </Stack>
            </Container>
        </AppLayout>
    );
}
