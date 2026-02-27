import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

export async function POST(request: Request) {
    try {
        const data = await request.formData();

        const submission = {
            id: crypto.randomUUID(),
            name: data.get('name')?.toString() || '',
            email: data.get('email')?.toString() || '',
            phone: data.get('phone')?.toString() || '',
            service: data.get('service')?.toString() || '',
            date: data.get('date')?.toString() || '',
            message: data.get('message')?.toString() || '',
            createdAt: new Date().toISOString()
        };

        const filePath = path.join(process.cwd(), 'data', 'submissions.json');

        // Ensure data directory and file exist
        let existingData = [];
        try {
            const fileData = await fs.readFile(filePath, 'utf-8');
            existingData = JSON.parse(fileData);
        } catch (e) {
            // File might not exist yet, which is fine
            existingData = [];
        }

        existingData.push(submission);

        await fs.writeFile(filePath, JSON.stringify(existingData, null, 2));

        return NextResponse.json({ success: true, submission }, { status: 201 });
    } catch (error) {
        console.error('Submission error:', error);
        return NextResponse.json({ success: false, error: 'Failed to save submission' }, { status: 500 });
    }
}
