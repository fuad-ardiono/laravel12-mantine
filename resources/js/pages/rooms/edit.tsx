import { Head, Link, useForm } from '@inertiajs/react';
import {
    Container,
    Stack,
    Title,
    TextInput,
    NumberInput,
    Select,
    Button,
    Group,
    Card,
} from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface Room {
    id: number;
    room_code: string;
    capacity: number;
    status: string;
    created_at: string;
    updated_at: string;
}

interface RoomsEditProps {
    room: Room;
    statuses: Record<string, string>;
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
        title: 'Edit Room',
        href: `/rooms/edit`,
    },
];

export default function RoomsEdit({ room, statuses }: RoomsEditProps) {
    const { data, setData, put, processing, errors } = useForm({
        room_code: room.room_code,
        capacity: room.capacity.toString(),
        status: room.status,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/rooms/${room.id}`);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Room" />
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

                    <Title order={2}>Edit Room</Title>

                    <Card withBorder p="lg">
                        <form onSubmit={handleSubmit}>
                            <Stack gap="md">
                                <TextInput
                                    label="Room Code"
                                    placeholder="e.g., CONF-001"
                                    value={data.room_code}
                                    onChange={(e) => setData('room_code', e.currentTarget.value)}
                                    error={errors.room_code}
                                    required
                                />

                                <NumberInput
                                    label="Capacity"
                                    placeholder="e.g., 10"
                                    value={data.capacity}
                                    onChange={(value) => setData('capacity', value as string)}
                                    error={errors.capacity}
                                    min={1}
                                    max={1000}
                                    required
                                />

                                <Select
                                    label="Status"
                                    value={data.status}
                                    onChange={(value) => setData('status', value || 'available')}
                                    data={Object.entries(statuses).map(([key, value]) => ({
                                        value: key,
                                        label: value,
                                    }))}
                                    error={errors.status}
                                    required
                                />

                                <Group mt="md">
                                    <Button type="submit" loading={processing}>
                                        Update Room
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
