import { Head } from '@inertiajs/react';
import { Grid, Card, Paper, Stack } from '@mantine/core';
import { PlaceholderPattern } from '@/components/ui/placeholder-pattern';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

export default function Dashboard() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <Stack px={15} py={15}>
                    <Grid>
                        <Grid.Col span={{ base: 12, md: 4 }}>
                            <Card shadow="sm" p="md" radius="md" withBorder h={200} pos="relative">
                                <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
                            </Card>
                        </Grid.Col>
                        <Grid.Col span={{ base: 12, md: 4 }}>
                            <Card shadow="sm" p="md" radius="md" withBorder h={200} pos="relative">
                                <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
                            </Card>
                        </Grid.Col>
                        <Grid.Col span={{ base: 12, md: 4 }}>
                            <Card shadow="sm" p="md" radius="md" withBorder h={200} pos="relative">
                                <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
                            </Card>
                        </Grid.Col>
                    </Grid>
                    <Paper shadow="sm" p="md" radius="md" withBorder style={{ minHeight: '400px', flex: 1 }} pos="relative">
                        <PlaceholderPattern className="absolute inset-0 size-full stroke-neutral-900/20 dark:stroke-neutral-100/20" />
                    </Paper>
                </Stack>
        </AppLayout>
    );
}
