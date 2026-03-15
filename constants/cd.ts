/**
 * Business rules and storage keys for CD borrowing.
 * @module constants/cd
 */

/** Number of days allowed before a borrow is considered overdue. */
export const BORROW_DAYS = 7;

/** Late fee in PHP per day past the due date. */
export const PENALTY_PER_DAY_PHP = 2;

/** AsyncStorage key for persisted app data. */
export const STORAGE_KEY = '@cd_borrowing_data';

/**
 * Schema version for the default CD catalog.
 * Increment when changing initialData.cds so existing installs receive the new list.
 */
export const CD_CATALOG_VERSION = 2;
