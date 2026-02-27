import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

export async function GET() {
    try {
        const filePath = path.join(process.cwd(), 'data', 'submissions.json');
        let existingData: Record<string, any>[] = [];

        try {
            const fileData = await fs.readFile(filePath, 'utf-8');
            existingData = JSON.parse(fileData);
        } catch (e) {
            existingData = [];
        }

        return NextResponse.json(existingData, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch submissions' }, { status: 500 });
    }
}
