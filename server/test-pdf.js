// Quick test to verify PDF generation works
import { generateReportPDF } from './pdfService.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('Testing PDF generation...');

const testReport = {
    id: 999,
    title: 'Test Pothole on Main Street',
    description: 'There is a large pothole on Main Street that needs immediate attention. Vehicle damage is highly likely.',
    category: 'Infrastructure',
    location: 'Main Street, Downtown',
    reporterName: 'Test User',
    reporterEmail: 'test@example.com',
    createdAt: new Date().toISOString()
};

try {
    const pdfPath = await generateReportPDF(testReport, null);
    console.log('✅ PDF generated successfully!');
    console.log('📄 PDF location:', pdfPath);
    console.log('\nCheck the server/pdfs/ directory for the generated PDF file!');
} catch (error) {
    console.error('❌ PDF generation failed:', error.message);
    console.error(error.stack);
}
