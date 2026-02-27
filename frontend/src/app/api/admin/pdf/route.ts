import { NextResponse } from 'next/server';
import PDFDocument from 'pdfkit';

// Helper to wrap the PDF generation stream into a Promise
const generatePDFBuffer = async (data: any): Promise<Buffer> => {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ margin: 50 });
        const buffers: Buffer[] = [];

        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => resolve(Buffer.concat(buffers)));
        doc.on('error', reject);

        // --- PDF Construction ---

        // Header: Company Info
        doc.fillColor('#d91c1c').fontSize(24).text('SMILEXMEDIA', { align: 'right' });
        doc.fillColor('#666666').fontSize(10)
            .text('Bangalore, Karnataka, India', { align: 'right' })
            .text('+91 98765 43210', { align: 'right' })
            .text('booking@smilexmedia.com', { align: 'right' });

        // Document Type Header
        doc.moveDown(2);
        doc.fillColor('#000000').fontSize(20).text(data.type, { align: 'left' });
        doc.fontSize(10).text(`Date: ${new Date().toLocaleDateString()}`);

        // Client Info
        doc.moveDown(2);
        doc.fontSize(12).text('BILL TO:');
        doc.fontSize(10).text(data.client.name)
            .text(data.client.email)
            .text(data.client.phone)
            .text(`Event Date: ${data.client.eventDate}`);

        doc.moveDown(3);

        // Table Header
        const tableTop = doc.y;
        doc.fontSize(10).fillColor('#000000');
        doc.text('DESCRIPTION', 50, tableTop, { width: 250 });
        doc.text('QTY', 300, tableTop);
        doc.text('RATE (INR)', 350, tableTop);
        doc.text('AMOUNT (INR)', 450, tableTop);

        // Divider Line
        doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).strokeColor('#cccccc').stroke();

        // Table Rows
        let y = tableTop + 25;
        data.items.forEach((item: any) => {
            doc.text(item.description, 50, y, { width: 250 });
            doc.text(item.quantity.toString(), 300, y);
            doc.text(item.rate.toFixed(2), 350, y);
            doc.text((item.quantity * item.rate).toFixed(2), 450, y);
            y += 20;
        });

        // Divider Line before Totals
        doc.moveTo(50, y).lineTo(550, y).strokeColor('#cccccc').stroke();
        y += 15;

        // Totals
        doc.text('Subtotal:', 350, y);
        doc.text(data.subtotal.toFixed(2), 450, y);
        y += 20;

        doc.text(`Tax (${data.taxRate}%):`, 350, y);
        doc.text(data.taxAmount.toFixed(2), 450, y);
        y += 20;

        doc.fontSize(12).text('TOTAL:', 350, y);
        doc.text(data.total.toFixed(2), 450, y);

        // Notes
        if (data.notes) {
            doc.moveDown(3);
            doc.fontSize(10).fillColor('#666666').text('Notes / Terms:');
            doc.text(data.notes);
        }

        // Footer
        doc.fontSize(8).text(
            'Thank you for choosing SmilexMedia. For any inquiries, please contact us.',
            50, 700, { align: 'center', width: 500 }
        );

        // Finalize PDF file
        doc.end();
    });
};

export async function POST(request: Request) {
    try {
        const data = await request.json();

        // Generate the PDF buffer
        const pdfBuffer = await generatePDFBuffer(data);

        // We send back the buffer as a downloadable response
        // Node Buffer needs to be converted to Uint8Array for Next.js Response body
        const uint8Array = new Uint8Array(pdfBuffer);

        return new NextResponse(uint8Array, {
            status: 200,
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename=SmilexMedia_${data.type}.pdf`
            }
        });

    } catch (error: any) {
        console.error('PDF Generation Error:', error);
        return NextResponse.json({
            error: 'Failed to generate PDF',
            message: error?.message || String(error),
            stack: error?.stack
        }, { status: 500 });
    }
}
