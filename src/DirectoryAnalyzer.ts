import * as fs from 'fs';
import * as path from 'path';
import { DirectoryReport } from './DirectoryReport';

export class DirectoryAnalyzer {
  public analyze(dirPath: string): DirectoryReport {
    const report: DirectoryReport = {
      files: 0,
      directories: 0,
      totalSize: 0,
      extensions: {}
    };

    this.parseDirectory(dirPath, report);
    return report;
  }

  private parseDirectory(currentPath: string, report: DirectoryReport): void {
    if (!fs.existsSync(currentPath)) {
      throw new Error(`Path does not exist: ${currentPath}`);
    }

    const items = fs.readdirSync(currentPath);

    for (const item of items) {
      const fullPath = path.join(currentPath, item);
      const stats = fs.statSync(fullPath);

      if (stats.isDirectory()) {
        report.directories++;
        this.parseDirectory(fullPath, report); // Рекурсивний виклик для вкладеної папки
      } else if (stats.isFile()) {
        report.files++;
        report.totalSize += stats.size;

        // Витягуємо розширення файлу (наприклад, .jpg, .ts)
        const ext = path.extname(item);
        if (ext) {
          report.extensions[ext] = (report.extensions[ext] || 0) + 1;
        }
      }
    }
  }
}