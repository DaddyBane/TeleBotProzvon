import { sharedPostgresStorage } from '../mastra/storage/index.js';

// Список разрешенных Telegram User ID (добавьте ваши ID сюда)
const ALLOWED_TELEGRAM_IDS = new Set([
  // Примеры ID - замените на реальные ID пользователей
  123456789, // Замените на реальный ID администратора
  987654321, // Замените на реальный ID пользователя
]);

/**
 * Проверяет, авторизован ли пользователь для использования бота
 */
export async function isUserAuthorized(telegramUserId: number): Promise<boolean> {
  return ALLOWED_TELEGRAM_IDS.has(telegramUserId);
}

/**
 * Добавляет пользователя в список разрешенных
 */
export async function addAuthorizedUser(telegramUserId: number): Promise<void> {
  ALLOWED_TELEGRAM_IDS.add(telegramUserId);
}

/**
 * Удаляет пользователя из списка разрешенных
 */
export async function removeAuthorizedUser(telegramUserId: number): Promise<void> {
  ALLOWED_TELEGRAM_IDS.delete(telegramUserId);
}

/**
 * Получает список всех разрешенных пользователей
 */
export function getAllAuthorizedUsers(): number[] {
  return Array.from(ALLOWED_TELEGRAM_IDS);
}