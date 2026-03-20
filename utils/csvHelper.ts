
import { Student, Teacher } from '../types';

/**
 * Downloads a string as a CSV file
 */
export const downloadCSV = (content: string, filename: string) => {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Converts Student array to CSV string
 */
export const studentsToCSV = (students: Student[]): string => {
  const headers = [
    'id', 'name', 'photoUrl', 'email', 'password', 'year', 'department', 'proctorId',
    'parents', 'academicRecords', 'attendance', 'skillrack', 'internships', 
    'achievements', 'competitions', 'workshops', 'coCurricular', 'extraCurricular', 
    'nptel', 'ptmLogs', 'leaves', 'history'
  ];

  const rows = students.map(s => {
    return headers.map(header => {
      const val = (s as any)[header];
      if (typeof val === 'object') {
        // Stringify and escape double quotes for CSV compatibility
        const json = JSON.stringify(val);
        return `"${json.replace(/"/g, '""')}"`;
      }
      return `"${String(val).replace(/"/g, '""')}"`;
    }).join(',');
  });

  return [headers.join(','), ...rows].join('\n');
};

/**
 * Converts Teacher array to CSV string
 */
export const teachersToCSV = (teachers: Teacher[]): string => {
  const headers = ['id', 'name', 'email', 'password', 'photoUrl', 'department', 'assignedStudents', 'history'];
  
  const rows = teachers.map(t => {
    return headers.map(header => {
      const val = (t as any)[header];
      if (typeof val === 'object') {
        const json = JSON.stringify(val);
        return `"${json.replace(/"/g, '""')}"`;
      }
      return `"${String(val).replace(/"/g, '""')}"`;
    }).join(',');
  });

  return [headers.join(','), ...rows].join('\n');
};

/**
 * Parses CSV string into Typed objects
 */
export const parseCSVData = (csv: string): any[] => {
  const lines = csv.split(/\r?\n/);
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.trim());
  
  return lines.slice(1).filter(line => line.trim()).map(line => {
    const row: any = {};
    let currentPos = 0;
    
    headers.forEach((header, i) => {
      let value = '';
      // Defensive: ensure currentPos isn't out of bounds
      if (currentPos >= line.length) {
        row[header] = '';
        return;
      }

      if (line[currentPos] === '"') {
        // Find end of quoted string, skipping escaped double quotes
        let endPos = currentPos + 1;
        while (endPos < line.length) {
          if (line[endPos] === '"' && line[endPos + 1] === '"') {
            endPos += 2;
          } else if (line[endPos] === '"') {
            break;
          } else {
            endPos++;
          }
        }
        value = line.substring(currentPos + 1, endPos).replace(/""/g, '"');
        // Move past the closing quote
        currentPos = endPos + 1;
        // If there's a comma after the quote, skip it
        if (line[currentPos] === ',') currentPos += 1;
      } else {
        const nextComma = line.indexOf(',', currentPos);
        if (nextComma === -1) {
          value = line.substring(currentPos);
          currentPos = line.length;
        } else {
          value = line.substring(currentPos, nextComma);
          currentPos = nextComma + 1;
        }
      }

      const trimmed = String(value).trim();
      if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        try {
          row[header] = JSON.parse(trimmed);
        } catch (e) {
          row[header] = value;
        }
      } else {
        if (trimmed !== '' && !isNaN(Number(trimmed))) {
          row[header] = Number(trimmed);
        } else {
          row[header] = value;
        }
      }
    });
    return row;
  });
};
