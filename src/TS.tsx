import { useMemo, useState } from 'react';
import {
    MaterialReactTable,
    MRT_EditActionButtons,
    type MRT_ColumnDef,
    type MRT_Row,
    type MRT_TableOptions,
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
import { type User, fakeData, usStates } from './makeData';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

export const Example = () => {
    const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

    /** -------------------- Validation -------------------- **/
    const validateUser = (user: User) => ({
        firstName: !user.firstName ? 'First Name is required' : '',
        lastName: !user.lastName ? 'Last Name is required' : '',
        email: !/^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/.test(user.email)
            ? 'Incorrect Email Format'
            : '',
    });

    /** -------------------- Columns -------------------- **/
    const columns = useMemo<MRT_ColumnDef<User>[]>(
        () =>
            [
                { accessorKey: 'id', header: 'Id', enableEditing: false, size: 80 },
                ...['firstName', 'lastName', 'email'].map((key) => ({
                    accessorKey: key,
                    header: key.replace(/^\w/, (c) => c.toUpperCase()),
                    muiEditTextFieldProps: {
                        required: true,
                        error: !!validationErrors[key],
                        helperText: validationErrors[key],
                        onFocus: () => setValidationErrors((prev) => ({ ...prev, [key]: '' })),
                        ...(key === 'email' && { type: 'email' }),
                    },
                })),
                {
                    accessorKey: 'state',
                    header: 'State',
                    editVariant: 'select',
                    editSelectOptions: usStates,
                    muiEditTextFieldProps: { select: true, error: !!validationErrors.state, helperText: validationErrors.state },
                },
            ] as MRT_ColumnDef<User>[],
        [validationErrors],
    );

    /** -------------------- React Query Hooks -------------------- **/
    const queryClient = useQueryClient();

    const createMutation = useMutation({
        mutationFn: async (user: User) => new Promise((res) => setTimeout(res, 1000)),
        onMutate: (newUser: User) =>
            queryClient.setQueryData(['users'], (prev: User[] | undefined) => [
                ...(prev || []),
                { ...newUser, id: (Math.random() + 1).toString(36).substring(7) },
            ]),
    });

    const updateMutation = useMutation({
        mutationFn: async (user: User) => new Promise((res) => setTimeout(res, 1000)),
        onMutate: (updatedUser: User) =>
            queryClient.setQueryData(['users'], (prev: User[] | undefined) =>
                prev?.map((user) => (user.id === updatedUser.id ? updatedUser : user)),
            ),
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: string) => new Promise((res) => setTimeout(res, 1000)),
        onMutate: (id: string) =>
            queryClient.setQueryData(['users'], (prev: User[] | undefined) => prev?.filter((u) => u.id !== id)),
    });

    const { data: users = [], isError, isLoading, isFetching } = useQuery<User[]>({
        queryKey: ['users'],
        queryFn: async () => new Promise<User[]>((res) => setTimeout(() => res(fakeData), 1000)),
        refetchOnWindowFocus: false,
    });

    /** -------------------- Handlers -------------------- **/
    const handleSaveRow = async ({
                                     values,
                                     table,
                                     mutation,
                                 }: {
        values: User;
        table: any;
        mutation: typeof createMutation | typeof updateMutation;
    }) => {
        const errors = validateUser(values);
        if (Object.values(errors).some(Boolean)) {
            setValidationErrors(errors);
            return;
        }
        setValidationErrors({});
        await mutation.mutateAsync(values);
        table.setEditingRow(null);
        table.setCreatingRow(null);
    };

    const handleDeleteRow = (row: MRT_Row<User>) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            deleteMutation.mutate(row.original.id);
        }
    };

    /** -------------------- Table -------------------- **/
    const table = useMaterialReactTable({
        columns,
        data: users,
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
                <DialogTitle variant="h3">Create New User</DialogTitle>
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
                <DialogTitle variant="h3">Edit User</DialogTitle>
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
                Create New User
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
