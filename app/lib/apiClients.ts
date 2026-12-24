// Single entry point for the demo data clients. They all read and write the
// in-browser demo database in ./demo/db.ts; nothing is sent over the network.
export { authClient } from './clients/authClient';
export { businessClient } from './clients/businessClient';
export { businessUsersClient } from './clients/businessUsersClient';
export { productsClient } from './clients/productsClient';
export { purchasesClient } from './clients/purchasesClient';
export { reportsClient } from './clients/reportsClient';
export { salesClient } from './clients/salesClient';
export { usersClient } from './clients/usersClient';
export { resetDemoData } from './demo/db';
