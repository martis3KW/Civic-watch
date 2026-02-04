import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure PDFs directory exists
const pdfsDir = path.join(__dirname, 'pdfs');
if (!fs.existsSync(pdfsDir)) {
    fs.mkdirSync(pdfsDir, { recursive: true });
}

/**
 * Generate a professional PDF report for a civic issue
 * @param {Object} reportData - Report information
 * @param {number} reportData.id - Report ID
 * @param {string} reportData.title - Report title
 * @param {string} reportData.description - Report description
 * @param {string} reportData.category - Report category
 * @param {string} reportData.location - Report location
 * @param {string} reportData.reporterName - Reporter name
 * @param {string} reportData.reporterEmail - Reporter email
 * @param {string} reportData.createdAt - Timestamp
 * @param {string} imagePath - Path to uploaded image (optional)
 * @returns {Promise<string>} Path to generated PDF
 */
export async function generateReportPDF(reportData, imagePath = null) {
    return new Promise((resolve, reject) => {
        try {
            const fileName = `report-${reportData.id}-${Date.now()}.pdf`;
            const pdfPath = path.join(pdfsDir, fileName);

            // Create PDF document
            const doc = new PDFDocument({
                size: 'A4',
                margins: { top: 50, bottom: 50, left: 50, right: 50 }
            });

            const stream = fs.createWriteStream(pdfPath);
            doc.pipe(stream);

            // Header with CivicWatch branding
            doc.fontSize(24)
                .fillColor('#2563eb')
                .text('🏛️ CIVICWATCH', { align: 'center' });

            doc.fontSize(16)
                .fillColor('#666')
                .text('Civic Issue Report', { align: 'center' });

            doc.moveDown(0.5);

            // Report ID badge
            doc.fontSize(12)
                .fillColor('#3730a3')
                .rect(doc.x, doc.y, 150, 30)
                .fillAndStroke('#e0e7ff', '#3730a3');

            doc.fillColor('#3730a3')
                .fontSize(14)
                .text(`Report #${reportData.id}`, doc.x + 10, doc.y - 22, { width: 130 });

            doc.moveDown(2);

            // Divider line
            doc.moveTo(50, doc.y)
                .lineTo(550, doc.y)
                .stroke('#e5e7eb');

            doc.moveDown();

            // Submission Information
            doc.fontSize(10)
                .fillColor('#6b7280')
                .text('SUBMISSION INFORMATION', { underline: true });

            doc.moveDown(0.5);

            doc.fontSize(10)
                .fillColor('#333');

            doc.text(`Submission Date: ${new Date(reportData.createdAt).toLocaleString()}`, {
                continued: false
            });
            doc.text(`Reporter: ${reportData.reporterName || 'Anonymous'}`);
            doc.text(`Email: ${reportData.reporterEmail || 'Not provided'}`);

            doc.moveDown(1.5);

            // Report Details
            doc.fontSize(10)
                .fillColor('#6b7280')
                .text('REPORT DETAILS', { underline: true });

            doc.moveDown(0.5);

            doc.fontSize(10)
                .fillColor('#333');

            doc.text('Title:', { continued: true, width: 60 });
            doc.fontSize(11)
                .fillColor('#000')
                .text(reportData.title, { continued: false });

            doc.moveDown(0.5);

            doc.fontSize(10)
                .fillColor('#333')
                .text('Category:', { continued: true, width: 60 });
            doc.fillColor('#000')
                .text(reportData.category, { continued: false });

            doc.moveDown(0.5);

            doc.fontSize(10)
                .fillColor('#333')
                .text('Location:', { continued: true, width: 60 });
            doc.fillColor('#000')
                .text(reportData.location, { continued: false });

            doc.moveDown(0.5);

            doc.fontSize(10)
                .fillColor('#333')
                .text('Description:');

            doc.moveDown(0.3);

            doc.fontSize(10)
                .fillColor('#000')
                .text(reportData.description, {
                    width: 495,
                    align: 'left'
                });

            doc.moveDown(1.5);

            // Add image if provided
            if (imagePath && fs.existsSync(imagePath)) {
                const pageHeight = doc.page.height;
                const currentY = doc.y;

                // Check if we need a new page for the image
                if (currentY > pageHeight - 250) {
                    doc.addPage();
                }

                doc.fontSize(10)
                    .fillColor('#6b7280')
                    .text('ATTACHED IMAGE', { underline: true });

                doc.moveDown(0.5);

                try {
                    // Add image with max width 500px
                    doc.image(imagePath, {
                        fit: [500, 300],
                        align: 'center'
                    });
                } catch (imageError) {
                    console.warn('Could not embed image in PDF:', imageError.message);
                    doc.fontSize(9)
                        .fillColor('#999')
                        .text('(Image could not be embedded)');
                }

                doc.moveDown();
            }

            // Footer
            const bottomY = doc.page.height - 100;
            doc.y = bottomY;

            doc.moveTo(50, doc.y)
                .lineTo(550, doc.y)
                .stroke('#e5e7eb');

            doc.moveDown(0.5);

            doc.fontSize(8)
                .fillColor('#9ca3af')
                .text('This is an official report generated by CivicWatch', { align: 'center' });

            doc.text(`Generated on: ${new Date().toLocaleString()}`, { align: 'center' });

            // Finalize PDF
            doc.end();

            stream.on('finish', () => {
                console.log(`✅ PDF generated: ${fileName}`);
                resolve(pdfPath);
            });

            stream.on('error', (error) => {
                console.error('❌ PDF generation error:', error);
                reject(error);
            });

        } catch (error) {
            console.error('❌ PDF generation failed:', error);
            reject(error);
        }
    });
}

/**
 * Delete a PDF file
 * @param {string} pdfPath - Path to PDF file to delete
 */
export function deletePDF(pdfPath) {
    try {
        if (fs.existsSync(pdfPath)) {
            fs.unlinkSync(pdfPath);
            console.log(`🗑️  PDF deleted: ${path.basename(pdfPath)}`);
        }
    } catch (error) {
        console.error('Error deleting PDF:', error.message);
    }
}
