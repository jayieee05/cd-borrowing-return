/**
 * Domain types for the CD borrowing app.
 * @module types
 */

/** A single CD title in the library inventory. */
export interface CD {
  id: string;
  title: string;
  artist: string;
  totalCopies: number;
  availableCopies: number;
}

/** An active borrow: one copy of a CD currently checked out. */
export interface BorrowedRecord {
  id: string;
  cdId: string;
  cdTitle: string;
  cdArtist: string;
  borrowerName: string;
  borrowDate: string; /** ISO 8601 */
  dueDate: string;    /** ISO 8601 */
}

/** Full persisted app state (inventory, active borrows, aggregates). */
export interface AppData {
  cds: CD[];
  borrowed: BorrowedRecord[];
  totalBorrowCount: number;
  totalIncome: number;
}
