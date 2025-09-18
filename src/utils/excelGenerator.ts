import ExcelJS from 'exceljs';
import { generateRussianFullName, generateUniqueNumbers, CityName } from './russianDataGenerator.js';

export interface PersonData {
  fullName: string;
  phoneNumber: string;
  city: string;
}

/**
 * Генерирует данные людей для указанного города
 */
export function generatePeopleData(city: CityName, count: number): PersonData[] {
  const phoneNumbers = generateUniqueNumbers(city, count);
  
  return phoneNumbers.map(phoneNumber => ({
    fullName: generateRussianFullName(),
    phoneNumber,
    city,
  }));
}

/**
 * Создает Excel файл с данными людей
 */
export async function createExcelFile(data: PersonData[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('База данных');

  // Настраиваем заголовки
  worksheet.columns = [
    { header: 'ФИО', key: 'fullName', width: 30 },
    { header: 'Домашний телефон', key: 'phoneNumber', width: 18 },
    { header: 'Город', key: 'city', width: 20 },
  ];

  // Добавляем данные
  data.forEach(person => {
    worksheet.addRow({
      fullName: person.fullName,
      phoneNumber: person.phoneNumber,
      city: person.city,
    });
  });

  // Стилизуем заголовки
  worksheet.getRow(1).eachCell(cell => {
    cell.font = { bold: true };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE6E6FA' },
    };
    cell.border = {
      top: { style: 'thin' },
      left: { style: 'thin' },
      bottom: { style: 'thin' },
      right: { style: 'thin' },
    };
  });

  // Автоподбор ширины колонок
  worksheet.columns.forEach(column => {
    if (column.eachCell) {
      let maxLength = 0;
      column.eachCell({ includeEmpty: true }, cell => {
        const columnLength = cell.value ? cell.value.toString().length : 10;
        if (columnLength > maxLength) {
          maxLength = columnLength;
        }
      });
      column.width = maxLength < 10 ? 10 : maxLength;
    }
  });

  // Возвращаем буфер с Excel файлом
  const buffer = await workbook.xlsx.writeBuffer();
  return buffer as Buffer;
}

/**
 * Парсит Excel/CSV файл и извлекает номера телефонов
 */
export async function parseExcelFile(fileBuffer: Buffer, filename?: string): Promise<{ phoneNumbers: string[], originalData: any[] }> {
  // Определяем тип файла по расширению
  const isCSV = filename && filename.toLowerCase().endsWith('.csv');
  
  const workbook = new ExcelJS.Workbook();
  
  if (isCSV) {
    // Для CSV файлов создаем лист и добавляем данные из CSV
    const csvText = fileBuffer.toString('utf-8');
    const lines = csvText.split('\n').filter(line => line.trim());
    
    const worksheet = workbook.addWorksheet('Sheet1');
    lines.forEach((line, index) => {
      const cells = line.split(',').map(cell => cell.trim().replace(/^"|"$/g, ''));
      worksheet.addRow(cells);
    });
  } else {
    await workbook.xlsx.load(fileBuffer);
  }

  const worksheet = workbook.getWorksheet(1);
  if (!worksheet) {
    throw new Error('Файл не содержит рабочих листов');
  }

  const phoneNumbers: string[] = [];
  const originalData: any[] = [];

  // Получаем заголовки из первой строки
  const headers: string[] = [];
  const firstRow = worksheet.getRow(1);
  firstRow.eachCell((cell, colNumber) => {
    headers[colNumber] = cell.value?.toString() || `Column${colNumber}`;
  });

  // Читаем данные начиная со второй строки
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return; // Пропускаем заголовки

    const rowData: any = {};
    let hasPhoneNumber = false;

    row.eachCell((cell, colNumber) => {
      const value = cell.value?.toString() || '';
      const header = headers[colNumber] || `Column${colNumber}`;
      rowData[header] = value;

      // Ищем номера телефонов (содержат цифры и могут содержать +, -, (, ), пробелы)
      if (value && /[\+\d\-\(\)\s]{7,}/.test(value) && /\d{7,}/.test(value.replace(/[\D]/g, ''))) {
        phoneNumbers.push(value);
        hasPhoneNumber = true;
      }
    });

    if (hasPhoneNumber || Object.keys(rowData).length > 0) {
      originalData.push(rowData);
    }
  });

  return { phoneNumbers, originalData };
}

/**
 * Добавляет колонку со статусами звонков в Excel файл
 */
export async function addCallStatusToExcel(fileBuffer: Buffer, filename?: string): Promise<Buffer> {
  // Определяем тип файла по расширению
  const isCSV = filename && filename.toLowerCase().endsWith('.csv');
  
  const workbook = new ExcelJS.Workbook();
  
  if (isCSV) {
    // Для CSV файлов создаем лист и добавляем данные из CSV
    const csvText = fileBuffer.toString('utf-8');
    const lines = csvText.split('\n').filter(line => line.trim());
    
    const worksheet = workbook.addWorksheet('Sheet1');
    lines.forEach((line, index) => {
      const cells = line.split(',').map(cell => cell.trim().replace(/^"|"$/g, ''));
      worksheet.addRow(cells);
    });
  } else {
    await workbook.xlsx.load(fileBuffer);
  }

  const worksheet = workbook.getWorksheet(1);
  if (!worksheet) {
    throw new Error('Файл не содержит рабочих листов');
  }

  // Находим последнюю колонку
  const lastColumn = worksheet.columnCount + 1;
  
  // Добавляем заголовок для новой колонки
  worksheet.getCell(1, lastColumn).value = 'Статус';
  
  // Стилизуем заголовок
  const headerCell = worksheet.getCell(1, lastColumn);
  headerCell.font = { bold: true };
  headerCell.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE6E6FA' },
  };
  headerCell.border = {
    top: { style: 'thin' },
    left: { style: 'thin' },
    bottom: { style: 'thin' },
    right: { style: 'thin' },
  };

  // Добавляем случайные статусы для каждой строки с данными
  const statuses = ['ДЗВ', 'НЕДЗВ'];
  
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return; // Пропускаем заголовок
    
    // Генерируем случайный статус
    const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
    worksheet.getCell(rowNumber, lastColumn).value = randomStatus;
  });

  // Автоподбор ширины для новой колонки
  worksheet.getColumn(lastColumn).width = 12;

  // Возвращаем обновленный файл
  const buffer = await workbook.xlsx.writeBuffer();
  return buffer as Buffer;
}