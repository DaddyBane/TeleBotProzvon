import { faker } from '@faker-js/faker/locale/ru';

// Коды городов России с их домашними телефонными кодами
export const CITY_CODES = {
  'Москва': ['495', '499'],
  'Санкт-Петербург': ['812'],
  'Новосибирск': ['383'],
  'Екатеринбург': ['343'],
  'Казань': ['843'],
  'Нижний Новгород': ['831'],
  'Челябинск': ['351'],
  'Самара': ['846'],
  'Омск': ['381'],
  'Ростов-на-Дону': ['863'],
  'Уфа': ['347'],
  'Красноярск': ['391'],
  'Воронеж': ['473', '474'],
  'Пермь': ['342'],
  'Волгоград': ['844'],
  'Краснодар': ['861'],
  'Саратов': ['845'],
  'Тюмень': ['345'],
  'Тольятти': ['848'],
  'Ижевск': ['341'],
  'Барнаул': ['385'],
  'Ульяновск': ['842'],
  'Иркутск': ['395'],
  'Владивосток': ['423'],
  'Ярославль': ['485'],
  'Хабаровск': ['421'],
  'Махачкала': ['872'],
  'Томск': ['382'],
  'Оренбург': ['353'],
  'Кемерово': ['384'],
  'Новокузнецк': ['384'],
  'Рязань': ['491'],
  'Астрахань': ['851'],
  'Пенза': ['841'],
  'Липецк': ['474'],
  'Тула': ['487'],
  'Киров': ['833'],
  'Чебоксары': ['835'],
  'Брянск': ['483'],
  'Магнитогорск': ['351'],
  'Курск': ['471'],
  'Иваново': ['493'],
  'Тверь': ['482'],
  'Сочи': ['862'],
  'Белгород': ['472'],
  'Нижний Тагил': ['343'],
  'Архангельск': ['818'],
  'Владимир': ['492'],
  'Чита': ['302'],
  'Калининград': ['401'],
  'Сургут': ['346'],
  'Смоленск': ['481'],
  'Волжский': ['844'],
  'Курган': ['352'],
  'Орел': ['486'],
  'Череповец': ['820'],
  'Вологда': ['817'],
  'Мурманск': ['815'],
  'Якутск': ['411'],
  'Петрозаводск': ['814'],
} as const;

export type CityName = keyof typeof CITY_CODES;

/**
 * Генерирует реалистичное русское ФИО
 */
export function generateRussianFullName(): string {
  const lastName = faker.person.lastName();
  const firstName = faker.person.firstName();
  const middleName = faker.person.middleName();
  
  return `${lastName} ${firstName} ${middleName}`;
}

/**
 * Генерирует домашний телефонный номер для указанного города
 */
export function generateLandlineNumber(city: CityName): string {
  const codes = CITY_CODES[city];
  if (!codes) {
    throw new Error(`Неизвестный город: ${city}`);
  }
  
  // Выбираем случайный код из доступных для города
  const areaCode = codes[Math.floor(Math.random() * codes.length)];
  
  // Генерируем оставшиеся цифры номера (обычно 7 цифр после кода города)
  const subscriberNumber = faker.string.numeric(7);
  
  // Возвращаем в формате +7(код)номер
  return `+7(${areaCode})${subscriberNumber}`;
}

/**
 * Генерирует уникальные номера телефонов для города
 */
export function generateUniqueNumbers(city: CityName, count: number): string[] {
  const numbers = new Set<string>();
  
  while (numbers.size < count) {
    const number = generateLandlineNumber(city);
    numbers.add(number);
  }
  
  return Array.from(numbers);
}

/**
 * Проверяет, существует ли город в базе
 */
export function isValidCity(city: string): city is CityName {
  return city in CITY_CODES;
}

/**
 * Получает список всех доступных городов
 */
export function getAvailableCities(): string[] {
  return Object.keys(CITY_CODES);
}

/**
 * Ищет города по частичному совпадению названия
 */
export function searchCities(query: string): string[] {
  const normalizedQuery = query.toLowerCase().trim();
  return getAvailableCities().filter(city => 
    city.toLowerCase().includes(normalizedQuery)
  );
}