# Data Validation Notes

The project protects both sides of the list-display workflow.

- Frontend list rendering uses `asArray`, `normalizeProduct`, `normalizeOrder`, and `normalizeCustomer` before mapping API responses.
- Backend API handlers validate incoming JSON bodies, checkout items, product stock, product price, and status updates.
- Empty or malformed API responses render graceful empty states instead of throwing runtime errors.
