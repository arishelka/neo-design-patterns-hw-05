import { ReportAdapter } from './ReportAdapter';
import { JsonReportAdapter } from './JsonReportAdapter';
import { CsvReportAdapter } from './CsvReportAdapter';
import { XmlReportAdapter } from './XmlReportAdapter';
import { AnalyzerFacade } from './AnalyzerFacade';
import * as fs from 'fs';
import * as path from 'path';

export class ReportManager {
  private format: string;

  constructor(format: string) {
    this.format = format.toLowerCase();
  }

  public generateReport(targetPath: string): void {
    try {
      let adapter: ReportAdapter;

      // 1. Вибір адаптера згідно з форматом
      switch (this.format) {
        case 'json':
          adapter = new JsonReportAdapter();
          break;
        case 'csv':
          adapter = new CsvReportAdapter();
          break;
        case 'xml':
          adapter = new XmlReportAdapter();
          break;
        default:
          throw new Error(`Unsupported format type: ${this.format}`);
      }

      // 2. Делегування низькорівневому фасаду
      const analyzerFacade = new AnalyzerFacade(adapter);
      const reportContent = analyzerFacade.generateReport(targetPath);

      // 3. Збереження результату
      const reportsDir = path.join(process.cwd(), 'reports');
      if (!fs.existsSync(reportsDir)) {
        fs.mkdirSync(reportsDir, { recursive: true });
      }

      // Формуємо ім'я файлу: замінюємо двокрапки в ISO-строці, щоб Windows не сварився на ім'я
      const timestamp = new Date().toISOString().replace(/:/g, '-');
      const fileName = `report-${timestamp}.${this.format}`;
      const fullOutputPath = path.join(reportsDir, fileName);

      fs.writeFileSync(fullOutputPath, reportContent, 'utf-8');

      console.log(`Report generated successfully: ${path.relative(process.cwd(), fullOutputPath)}`);
    } catch (error: any) {
      console.error(`[ERROR]: Failed to generate report. Reason: ${error.message}`);
    }
  }
}