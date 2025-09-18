import { sharedPostgresStorage } from '../mastra/storage/index.js';

// Список разрешенных Telegram User ID 
// ВАЖНО: Добавьте реальные Telegram User ID для пользователей, которым разрешен доступ к боту
//
// Как узнать свой Telegram User ID:
// 1. Найдите бота @userinfobot в Telegram
// 2. Отправьте ему любое сообщение
// 3. Он пришлет ваш User ID (числовой идентификатор)
// 4. Добавьте этот ID в список ниже
//
// Пример: если ваш ID 123456789, добавьте строку: 123456789,
//
const ALLOWED_TELEGRAM_IDS = new Set([
  // Добавьте реальные Telegram User ID здесь:
  // 123456789, // ID первого пользователя
  // 987654321, // ID второго пользователя
  // Пока список пуст - добавьте ID пользователей для работы бота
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