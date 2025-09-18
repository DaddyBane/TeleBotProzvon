import { IMastraLogger } from '@mastra/core/logger';
import { isUserAuthorized } from './utils/auth.js';
import { stateManager, BotState } from './utils/stateManager.js';
import {
  sendTelegramMessage,
  sendTelegramDocument,
  getTelegramFile,
  createInlineKeyboard,
} from './utils/telegram.js';
import { isValidCity, searchCities, CityName } from './utils/russianDataGenerator.js';
import { generatePeopleData, createExcelFile, parseExcelFile, addCallStatusToExcel } from './utils/excelGenerator.js';

export interface TelegramUpdate {
  message?: {
    message_id: number;
    from: {
      id: number;
      first_name: string;
      username?: string;
    };
    chat: {
      id: number;
    };
    text?: string;
    document?: {
      file_id: string;
      file_name: string;
      file_size: number;
    };
  };
  callback_query?: {
    id: string;
    from: {
      id: number;
      first_name: string;
      username?: string;
    };
    message: {
      chat: {
        id: number;
      };
    };
    data: string;
  };
}

/**
 * Основной обработчик Telegram сообщений
 */
export async function handleTelegramUpdate(update: TelegramUpdate, logger?: IMastraLogger): Promise<void> {
  logger?.info('📝 [TelegramBot] Получено обновление', { update });

  try {
    // Обрабатываем callback query (нажатия на кнопки)
    if (update.callback_query) {
      await handleCallbackQuery(update.callback_query, logger);
      return;
    }

    // Обрабатываем обычные сообщения
    if (update.message) {
      await handleMessage(update.message, logger);
      return;
    }

    logger?.warn('[TelegramBot] Неизвестный тип обновления');
  } catch (error) {
    logger?.error('❌ [TelegramBot] Ошибка обработки обновления', { error });
  }
}

/**
 * Обработчик нажатий на кнопки
 */
async function handleCallbackQuery(callbackQuery: any, logger?: IMastraLogger): Promise<void> {
  const userId = callbackQuery.from.id;
  const chatId = callbackQuery.message.chat.id;
  const data = callbackQuery.data;

  logger?.info('🔘 [TelegramBot] Нажата кнопка', { userId, chatId, data });

  // Проверяем авторизацию
  if (!(await isUserAuthorized(userId))) {
    await sendTelegramMessage(chatId, '❌ У вас нет доступа к боту.', undefined, logger);
    return;
  }

  // Обрабатываем нажатие кнопки
  if (data === 'database') {
    await handleDatabaseRequest(chatId, logger);
  } else if (data === 'dialing') {
    await handleDialingRequest(chatId, logger);
  }
}

/**
 * Обработчик обычных сообщений
 */
async function handleMessage(message: any, logger?: IMastraLogger): Promise<void> {
  const userId = message.from.id;
  const chatId = message.chat.id;
  const text = message.text;

  logger?.info('💬 [TelegramBot] Получено сообщение', { userId, chatId, text });

  // Проверяем авторизацию
  if (!(await isUserAuthorized(userId))) {
    await sendTelegramMessage(chatId, '❌ У вас нет доступа к боту.', undefined, logger);
    return;
  }

  // Получаем текущее состояние пользователя
  const userState = await stateManager.getUserState(chatId);

  // Команда /start - показываем главное меню
  if (text === '/start') {
    await showMainMenu(chatId, logger);
    return;
  }

  // Обрабатываем в зависимости от состояния
  switch (userState.state) {
    case BotState.WAITING_FOR_CITY:
      await handleCityInput(chatId, text, logger);
      break;

    case BotState.WAITING_FOR_FILE:
      if (message.document) {
        await handleFileUpload(chatId, message.document, logger);
      } else {
        await sendTelegramMessage(chatId, '📎 Пожалуйста, отправьте файл с номерами телефонов.', undefined, logger);
      }
      break;

    default:
      // Если пользователь в состоянии IDLE или другом, показываем меню
      await showMainMenu(chatId, logger);
  }
}

/**
 * Показывает главное меню с кнопками
 */
async function showMainMenu(chatId: number, logger?: IMastraLogger): Promise<void> {
  const keyboard = createInlineKeyboard([
    [
      { text: '📊 База данных', data: 'database' },
      { text: '☎️ Дозвон', data: 'dialing' },
    ],
  ]);

  const welcomeText = `
🤖 <b>Добро пожаловать в бот управления базой данных!</b>

Выберите необходимое действие:

📊 <b>База данных</b> - Генерация базы российских домашних номеров по городу
☎️ <b>Дозвон</b> - Обработка файла с добавлением статусов звонков

Выберите опцию из меню ниже:
  `.trim();

  await sendTelegramMessage(chatId, welcomeText, keyboard, logger);
  await stateManager.resetUserState(chatId);
}

/**
 * Обрабатывает запрос на создание базы данных
 */
async function handleDatabaseRequest(chatId: number, logger?: IMastraLogger): Promise<void> {
  const text = `
📊 <b>Генерация базы данных</b>

Введите название города для генерации базы российских домашних номеров.

<i>Поддерживаются города:</i>
Москва, Санкт-Петербург, Новосибирск, Екатеринбург, Казань, Нижний Новгород, Челябинск, Самара, Омск, Ростов-на-Дону, Уфа, Красноярск, Воронеж, Пермь, Волгоград, Краснодар, Саратов, Тюмень, Тольятти, Ижевск, Барнаул и другие...

🏙️ <b>Введите название города:</b>
  `.trim();

  await sendTelegramMessage(chatId, text, undefined, logger);
  await stateManager.updateUserState(chatId, BotState.WAITING_FOR_CITY);
}

/**
 * Обрабатывает ввод города
 */
async function handleCityInput(chatId: number, cityInput: string, logger?: IMastraLogger): Promise<void> {
  if (!cityInput) {
    await sendTelegramMessage(chatId, '❌ Пожалуйста, введите название города.', undefined, logger);
    return;
  }

  // Ищем подходящие города
  const matchingCities = searchCities(cityInput);

  if (matchingCities.length === 0) {
    await sendTelegramMessage(
      chatId,
      `❌ Город "${cityInput}" не найден в базе. Пожалуйста, введите другой город.`,
      undefined,
      logger,
    );
    return;
  }

  // Если найден точно один город, используем его
  if (matchingCities.length === 1 && isValidCity(matchingCities[0])) {
    await generateDatabase(chatId, matchingCities[0] as CityName, logger);
    return;
  }

  // Если найдено несколько городов, предлагаем выбрать
  const cityText = matchingCities.slice(0, 5).join(', ');
  await sendTelegramMessage(
    chatId,
    `🔍 Найдено городов: ${cityText}.\nВведите точное название города.`,
    undefined,
    logger,
  );
}

/**
 * Генерирует базу данных для города
 */
async function generateDatabase(chatId: number, city: CityName, logger?: IMastraLogger): Promise<void> {
  logger?.info('🏗️ [TelegramBot] Генерация базы данных', { city, chatId });

  // Отправляем сообщение о начале генерации
  await sendTelegramMessage(chatId, '⏳ Ожидайте, база формируется...', undefined, logger);

  try {
    await stateManager.updateUserState(chatId, BotState.GENERATING_DATABASE, { city });

    // Генерируем случайное количество записей от 2000 до 5000
    const recordCount = Math.floor(Math.random() * (5000 - 2000 + 1)) + 2000;

    // Генерируем данные
    const peopleData = generatePeopleData(city, recordCount);

    // Создаем Excel файл
    const excelBuffer = await createExcelFile(peopleData);

    // Отправляем файл
    const filename = `база_${city}_${recordCount}_записей.xlsx`;
    const caption = `✅ База данных для города ${city}\n📊 Количество записей: ${recordCount}`;

    await sendTelegramDocument(chatId, excelBuffer, filename, caption, logger);

    logger?.info('✅ [TelegramBot] База данных отправлена', { city, recordCount });

    // Возвращаемся в главное меню
    setTimeout(() => {
      showMainMenu(chatId, logger);
    }, 1000);
  } catch (error) {
    logger?.error('❌ [TelegramBot] Ошибка генерации базы данных', { error, city });
    await sendTelegramMessage(chatId, '❌ Произошла ошибка при генерации базы данных. Попробуйте еще раз.', undefined, logger);
    await stateManager.resetUserState(chatId);
  }
}

/**
 * Обрабатывает запрос на дозвон
 */
async function handleDialingRequest(chatId: number, logger?: IMastraLogger): Promise<void> {
  const text = `
☎️ <b>Обработка дозвона</b>

Пришлите файл с номерами телефонов (Excel или CSV), и я добавлю к нему столбец со статусами звонков.

📎 <b>Отправьте файл для обработки:</b>
  `.trim();

  await sendTelegramMessage(chatId, text, undefined, logger);
  await stateManager.updateUserState(chatId, BotState.WAITING_FOR_FILE);
}

/**
 * Обрабатывает загруженный файл
 */
async function handleFileUpload(chatId: number, document: any, logger?: IMastraLogger): Promise<void> {
  logger?.info('📁 [TelegramBot] Загружен файл', { document });

  try {
    // Проверяем размер файла (максимум 20MB)
    if (document.file_size > 20 * 1024 * 1024) {
      await sendTelegramMessage(chatId, '❌ Файл слишком большой. Максимальный размер: 20MB', undefined, logger);
      return;
    }

    await stateManager.updateUserState(chatId, BotState.PROCESSING_FILE);

    // Отправляем сообщение о начале обработки
    await sendTelegramMessage(chatId, '⏳ Ожидайте, производится прозвон...', undefined, logger);

    // Имитируем задержку обработки (1 минута, как требовал пользователь)
    await new Promise(resolve => setTimeout(resolve, 60000));

    // Скачиваем файл
    const fileBuffer = await getTelegramFile(document.file_id, logger);

    // Парсим файл и добавляем статусы
    const { phoneNumbers } = await parseExcelFile(fileBuffer, document.file_name);
    
    if (phoneNumbers.length === 0) {
      await sendTelegramMessage(chatId, '❌ В файле не найдены номера телефонов.', undefined, logger);
      await stateManager.resetUserState(chatId);
      return;
    }

    // Добавляем статусы к файлу
    const processedBuffer = await addCallStatusToExcel(fileBuffer, document.file_name);

    // Отправляем обработанный файл
    const originalName = document.file_name || 'processed_file.xlsx';
    const processedName = originalName.replace(/\.(xlsx?|csv)$/i, '_с_результатами.xlsx');
    const caption = `✅ Обработка завершена\n📊 Найдено номеров: ${phoneNumbers.length}`;

    await sendTelegramDocument(chatId, processedBuffer, processedName, caption, logger);

    logger?.info('✅ [TelegramBot] Файл обработан и отправлен', { phoneCount: phoneNumbers.length });

    // Возвращаемся в главное меню
    setTimeout(() => {
      showMainMenu(chatId, logger);
    }, 1000);
  } catch (error) {
    logger?.error('❌ [TelegramBot] Ошибка обработки файла', { error });
    await sendTelegramMessage(chatId, '❌ Произошла ошибка при обработке файла. Убедитесь, что это правильный Excel или CSV файл.', undefined, logger);
    await stateManager.resetUserState(chatId);
  }
}