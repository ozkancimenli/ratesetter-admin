import { NextRequest, NextResponse } from 'next/server';
import { getMockRates, addMockRate } from '@/lib/mockData';
import { RateSchema } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const q = searchParams.get('q') || '';
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    let rates = getMockRates();

    // Filter by search query
    if (q) {
      const query = q.toLowerCase();
      rates = rates.filter(
        (rate) =>
          rate.project.toLowerCase().includes(query) ||
          rate.role.toLowerCase().includes(query)
      );
    }

    const total = rates.length;
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedRates = rates.slice(start, end);

    return NextResponse.json({
      items: paginatedRates,
      page,
      limit,
      total,
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = RateSchema.omit({ id: true, updatedAt: true }).parse(body);
    
    const newRate = addMockRate(validated);
    
    return NextResponse.json(newRate, { status: 201 });
  } catch (error: any) {
    if (error?.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

