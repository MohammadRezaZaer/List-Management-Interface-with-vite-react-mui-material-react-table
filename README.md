# List Management Interface

A React + TypeScript application for managing a list of items, with Create, Read, Update, and Delete (CRUD) functionality. Built with **Material React Table**, **React Query**, and **MUI** components.

## Features

* **List View**

    * Display a list of items with `Created At`, `Title`, and `Subtitle`.
    * Edit and Delete actions for each item.
    * `Created At` displayed as **relative time** (e.g., "3 hr ago").
* **Create Modal**

    * Add a new item with a modal form.
    * Automatically sets `Created At` timestamp.
    * Validation for required fields.
* **Edit Modal**

    * Edit existing item with modal pre-filled with current data.
    * Validation for required fields.
* **Delete Functionality**

    * Confirm before deleting an item.
* **Optimistic Updates**

    * Immediate UI updates using React Query.

## Tech Stack

* **React** (functional components + hooks)
* **TypeScript**
* **Material UI (MUI)**
* **Material React Table**
* **React Query**
* **Tailwind / CSS** optional for further styling

## Future Improvements

* Persist data to a real backend API.
* Add pagination or infinite scroll for large datasets.
* Add search/filter functionality.

## License

MIT MRZZRM © 2025

## What I did overly
```
feat: Refactor List Management Table with relative timestamps

- Refactored columns for DRY code (title/subtitle mapping)
- Added validation for title and subtitle fields
- CRUD implemented using React Query with optimistic updates
- Created At column now displays human-friendly relative time (e.g., "3 hr ago")
- Modals for create/edit integrated using Material React Table
- Row actions (Edit/Delete) with confirmation dialog for delete
- Top toolbar includes "Create New Item" button
```
