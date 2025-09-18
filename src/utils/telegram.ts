import { IMastraLogger } from '@mastra/core/logger';

export interface TelegramMessage {
  text: string;
  chatId: number;
  replyMarkup?: any;
}

export interface TelegramInlineKeyboard {
  inline_keyboard: Array<Array<{ text: string; callback_data: string }>>;
}

/**
 * Отправляет сообщение через Telegram API
 */
export async function sendTelegramMessage(
  chatId: number,
  text: string,
  replyMarkup?: TelegramInlineKeyboard,
  logger?: IMastraLogger,
): Promise<void> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken) {
    throw new Error('TELEGRAM_BOT_TOKEN не найден в переменных окружения');
  }

  const payload: any = {
    chat_id: chatId,
    text: text,
    parse_mode: 'HTML',
  };

  if (replyMarkup) {
    payload.reply_markup = replyMarkup;
  }

  logger?.info('📤 [Telegram] Отправка сообщения', { chatId, text: text.substring(0, 100) });

  try {
    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (!response.ok) {
      logger?.error('❌ [Telegram] Ошибка отправки сообщения', { error: result });
      throw new Error(`Telegram API error: ${result.description || response.statusText}`);
    }

    logger?.info('✅ [Telegram] Сообщение отправлено успешно');
  } catch (error) {
    logger?.error('❌ [Telegram] Ошибка при отправке сообщения', { error });
    throw error;
  }
}

/**
 * Отправляет файл через Telegram API
 */
export async function sendTelegramDocument(
  chatId: number,
  fileBuffer: Buffer,
  filename: string,
  caption?: string,
  logger?: IMastraLogger,
): Promise<void> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken) {
    throw new Error('TELEGRAM_BOT_TOKEN не найден в переменных окружения');
  }

  logger?.info('📤 [Telegram] Отправка файла', { chatId, filename });

  try {
    const formData = new FormData();
    formData.append('chat_id', chatId.toString());
    formData.append('document', new Blob([new Uint8Array(fileBuffer)]), filename);
    
    if (caption) {
      formData.append('caption', caption);
    }

    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendDocument`, {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
      logger?.error('❌ [Telegram] Ошибка отправки файла', { error: result });
      throw new Error(`Telegram API error: ${result.description || response.statusText}`);
    }

    logger?.info('✅ [Telegram] Файл отправлен успешно');
  } catch (error) {
    logger?.error('❌ [Telegram] Ошибка при отправке файла', { error });
    throw error;
  }
}

/**
 * Получает информацию о файле от Telegram API
 */
export async function getTelegramFile(fileId: string, logger?: IMastraLogger): Promise<Buffer> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken) {
    throw new Error('TELEGRAM_BOT_TOKEN не найден в переменных окружения');
  }

  logger?.info('📥 [Telegram] Получение файла', { fileId });

  try {
    // Получаем информацию о файле
    const fileInfoResponse = await fetch(`https://api.telegram.org/bot${botToken}/getFile?file_id=${fileId}`);
    const fileInfo = await fileInfoResponse.json();

    if (!fileInfoResponse.ok) {
      throw new Error(`Telegram API error: ${fileInfo.description}`);
    }

    // Скачиваем файл
    const fileResponse = await fetch(`https://api.telegram.org/file/bot${botToken}/${fileInfo.result.file_path}`);
    
    if (!fileResponse.ok) {
      throw new Error(`Failed to download file: ${fileResponse.statusText}`);
    }

    const fileBuffer = Buffer.from(await fileResponse.arrayBuffer());
    logger?.info('✅ [Telegram] Файл получен успешно', { size: fileBuffer.length });
    
    return fileBuffer;
  } catch (error) {
    logger?.error('❌ [Telegram] Ошибка при получении файла', { error });
    throw error;
  }
}

/**
 * Создает inline клавиатуру с кнопками
 */
export function createInlineKeyboard(buttons: Array<Array<{ text: string; data: string }>>): TelegramInlineKeyboard {
  return {
    inline_keyboard: buttons.map(row =>
      row.map(button => ({
        text: button.text,
        callback_data: button.data,
      }))
    ),
  };
}