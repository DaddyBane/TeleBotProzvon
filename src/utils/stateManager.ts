import { sharedPostgresStorage } from '../mastra/storage/index.js';

export interface UserState {
  chatId: number;
  state: BotState;
  data?: any;
  updatedAt: Date;
}

export enum BotState {
  IDLE = 'idle',
  WAITING_FOR_CITY = 'waiting_for_city',
  GENERATING_DATABASE = 'generating_database',
  WAITING_FOR_FILE = 'waiting_for_file',
  PROCESSING_FILE = 'processing_file',
}

class StateManager {
  private states = new Map<number, UserState>();

  /**
   * Получает состояние пользователя
   */
  async getUserState(chatId: number): Promise<UserState> {
    const existingState = this.states.get(chatId);
    if (existingState) {
      return existingState;
    }

    // Создаем новое состояние для пользователя
    const newState: UserState = {
      chatId,
      state: BotState.IDLE,
      updatedAt: new Date(),
    };
    this.states.set(chatId, newState);
    return newState;
  }

  /**
   * Обновляет состояние пользователя
   */
  async updateUserState(chatId: number, state: BotState, data?: any): Promise<void> {
    const userState: UserState = {
      chatId,
      state,
      data,
      updatedAt: new Date(),
    };
    this.states.set(chatId, userState);
  }

  /**
   * Сбрасывает состояние пользователя в IDLE
   */
  async resetUserState(chatId: number): Promise<void> {
    await this.updateUserState(chatId, BotState.IDLE);
  }
}

export const stateManager = new StateManager();