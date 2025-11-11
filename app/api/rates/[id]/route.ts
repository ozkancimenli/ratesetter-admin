import { NextRequest, NextResponse } from 'next/server';
import { updateMockRate, deleteMockRate } from '@/lib/mockData';
import { RateSchema } from '@/lib/types';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const { id } = await params;

    // Validate partial update
    const partialSchema = RateSchema.partial().omit({ id: true, updatedAt: true });
    const validated = partialSchema.parse(body);

    const updated = updateMockRate(id, validated);
    
    if (!updated) {
      return NextResponse.json(
        { error: 'Rate not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(updated);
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

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const deleted = deleteMockRate(id);

    if (!deleted) {
      return NextResponse.json(
        { error: 'Rate not found' },
        { status: 404 }
      );
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

