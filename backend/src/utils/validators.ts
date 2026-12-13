import { AppError } from '../errors/AppError';

export function requireNonEmptyString(value: unknown, fieldName: string): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new AppError(400, `${fieldName} is required.`);
  }
  return value.trim();
}

export function parseIsoDate(value: unknown, fieldName: string): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new AppError(400, `${fieldName} must be a valid date/time string.`);
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError(400, `${fieldName} must be a valid date/time string.`);
  }
  return parsed.toISOString();
}

export function parseNonNegativePrice(value: unknown, fieldName = 'Ticket price'): number {
  const num = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof num !== 'number' || !Number.isFinite(num) || num < 0) {
    throw new AppError(400, `${fieldName} must be a non-negative number.`);
  }
  return Math.round(num * 100) / 100;
}

export function parseWholeNumber(
  value: unknown,
  fieldName: string,
  minValue = 0
): number {
  if (typeof value === 'boolean' || value === null || value === undefined || value === '') {
    throw new AppError(400, `${fieldName} must be a whole number of at least ${minValue}.`);
  }
  const num = typeof value === 'string' ? Number(value) : value;
  if (typeof num !== 'number' || !Number.isInteger(num) || num < minValue) {
    throw new AppError(400, `${fieldName} must be a whole number of at least ${minValue}.`);
  }
  return num;
}
