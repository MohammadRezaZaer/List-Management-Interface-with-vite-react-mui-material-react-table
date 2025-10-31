import { useMemo, useState } from 'react';
import {
    MaterialReactTable,
    MRT_EditActionButtons,
    type MRT_ColumnDef,
    type MRT_Row,
    useMaterialReactTable,
} from 'material-react-table';
import {
    Box,
    Button,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Tooltip,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fakeData, type Item} from './makeData';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';



export const Example = () => {


    const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

    /** -------------------- Validation -------------------- **/
    const validateItem = (item: Item) => ({
        firstName: !item.title ? 'Title is required' : '',
        lastName: !item.subtitle ? 'Subtitle is required' : '',

    });

    /** -------------------- Columns -------------------- **/
    const columns = useMemo<MRT_ColumnDef<Item>[]>(
        () =>
            [
                { accessorKey: 'id', header: 'Id', enableEditing: false, size: 80 },
                {
                    accessorKey: 'createdAt',
                    header: 'Created At',
                    enableEditing: false,
                    size: 150,
                    Cell: ({ cell }) => {
                        const date = new Date(cell.getValue<string>());
                        if (isNaN(date.getTime())) return '-';

                        const now = new Date();
                        const diffMs = now.getTime() - date.getTime();
                        const diffSeconds = Math.floor(diffMs / 1000);
                        const diffMinutes = Math.floor(diffSeconds / 60);
                        const diffHours = Math.floor(diffMinutes / 60);
                        const diffDays = Math.floor(diffHours / 24);

                        if (diffSeconds < 60) return `${diffSeconds} sec ago`;
                        if (diffMinutes < 60) return `${diffMinutes} min ago`;
                        if (diffHours < 24) return `${diffHours} hr ago`;
                        return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
                    },
                },
                ...['title', 'subtitle'].map((key) => ({
                    accessorKey: key,
                    header: key.replace(/^\w/, (c) => c.toUpperCase()),
                    muiEditTextFieldProps: {
                        required: true,
                        error: !!validationErrors[key],
                        helperText: validationErrors[key],
                        onFocus: () => setValidationErrors((prev) => ({ ...prev, [key]: '' })),

                    },
                })),

            ] as MRT_ColumnDef<Item>[],
        [validationErrors],
    );

    /** -------------------- React Query Hooks -------------------- **/
    const queryClient = useQueryClient();

    const createMutation = useMutation({
        mutationFn: async (item: Item) => new Promise((res) => setTimeout(res, 1000)),
        onMutate: (newItem: Item) =>
            queryClient.setQueryData(['items'], (prev: Item[] | undefined) => [
                ...(prev || []),
                { ...newItem, id: (Math.random() + 1).toString(36).substring(7),createdAt: new Date().toISOString() },
            ]),
    });

    const updateMutation = useMutation({
        mutationFn: async (item: Item) => new Promise((res) => setTimeout(res, 1000)),
        onMutate: (updatedItem: Item) =>
            queryClient.setQueryData(['items'], (prev: Item[] | undefined) =>
                prev?.map((item) => (item.id === updatedItem.id ? updatedItem : item)),
            ),
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: string) => new Promise((res) => setTimeout(res, 1000)),
        onMutate: (id: string) =>
            queryClient.setQueryData(['items'], (prev: Item[] | undefined) => prev?.filter((u) => u.id !== id)),
    });

    const { data: items = [], isError, isLoading, isFetching } = useQuery<Item[]>({
        queryKey: ['items'],
        queryFn: async () => new Promise<Item[]>((res) => setTimeout(() => res(fakeData), 1000)),
        refetchOnWindowFocus: false,
    });

    /** -------------------- Handlers -------------------- **/
    const handleSaveRow = async ({
                                     values,
                                     table,
                                     mutation,
                                 }: {
        values: Item;
        table: any;
        mutation: typeof createMutation | typeof updateMutation;
    }) => {
        const errors = validateItem(values);
        if (Object.values(errors).some(Boolean)) {
            setValidationErrors(errors);
            return;
        }
        setValidationErrors({});
        await mutation.mutateAsync(values);
        table.setEditingRow(null);
        table.setCreatingRow(null);
    };

    const handleDeleteRow = (row: MRT_Row<Item>) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            deleteMutation.mutate(row.original.id);
        }
    };

    /** -------------------- Table -------------------- **/
    const table = useMaterialReactTable({
        columns,
        data: items,
        enableEditing: true,
        createDisplayMode: 'modal',
        editDisplayMode: 'modal',
        getRowId: (row) => row.id,
        muiToolbarAlertBannerProps: isError
            ? { color: 'error', children: 'Error loading data' }
            : undefined,
        muiTableContainerProps: { sx: { minHeight: '500px' } },
        onCreatingRowSave: ({ values, table }) => handleSaveRow({ values, table, mutation: createMutation }),
        onEditingRowSave: ({ values, table }) => handleSaveRow({ values, table, mutation: updateMutation }),
        onCreatingRowCancel: () => setValidationErrors({}),
        onEditingRowCancel: () => setValidationErrors({}),
        renderCreateRowDialogContent: ({ table, row, internalEditComponents }) => (
            <>
                <DialogTitle variant="h3">Create New Item</DialogTitle>
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {internalEditComponents}
                </DialogContent>
                <DialogActions>
                    <MRT_EditActionButtons variant="text" table={table} row={row} />
                </DialogActions>
            </>
        ),
        renderEditRowDialogContent: ({ table, row, internalEditComponents }) => (
            <>
                <DialogTitle variant="h3">Edit Item</DialogTitle>
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {internalEditComponents}
                </DialogContent>
                <DialogActions>
                    <MRT_EditActionButtons variant="text" table={table} row={row} />
                </DialogActions>
            </>
        ),
        renderRowActions: ({ row, table }) => (
            <Box sx={{ display: 'flex', gap: '1rem' }}>
                <Tooltip title="Edit">
                    <IconButton onClick={() => table.setEditingRow(row)}>
                        <EditIcon />
                    </IconButton>
                </Tooltip>
                <Tooltip title="Delete">
                    <IconButton color="error" onClick={() => handleDeleteRow(row)}>
                        <DeleteIcon />
                    </IconButton>
                </Tooltip>
            </Box>
        ),
        renderTopToolbarCustomActions: ({ table }) => (
            <Button variant="contained" onClick={() => table.setCreatingRow(true)}>
                Create New Item
            </Button>
        ),
        state: {
            isLoading,
            isSaving: createMutation.isPending || updateMutation.isPending || deleteMutation.isPending,
            showAlertBanner: isError,
            showProgressBars: isFetching,
        },
    });

    return <MaterialReactTable table={table} />;
};
