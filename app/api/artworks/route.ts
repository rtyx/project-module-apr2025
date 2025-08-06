import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const technique = searchParams.get('technique') || '';
    const dateFrom = searchParams.get('dateFrom') || '';
    const dateTo = searchParams.get('dateTo') || '';
    const movement = searchParams.get('movement') || '';
    const keyword = searchParams.get('keyword') || '';

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { alternativeTitles: { contains: search, mode: 'insensitive' } },
        { technique: { contains: search, mode: 'insensitive' } },
        { credit: { contains: search, mode: 'insensitive' } },
        { place: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (category) {
      where.category = category;
    }

    if (technique) {
      where.technique = { contains: technique, mode: 'insensitive' };
    }

    if (dateFrom || dateTo) {
      where.dateFrom = {};
      if (dateFrom) {
        where.dateFrom.gte = parseInt(dateFrom);
      }
      if (dateTo) {
        where.dateFrom.lte = parseInt(dateTo);
      }
    }

    if (movement) {
      where.movements = { has: movement };
    }

    if (keyword) {
      where.keywords = { has: keyword };
    }

    const [artworks, total] = await Promise.all([
      prisma.artwork.findMany({
        where,
        skip,
        take: limit,
        orderBy: { title: 'asc' },
      }),
      prisma.artwork.count({ where }),
    ]);

    return NextResponse.json({
      data: artworks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching artworks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch artworks' },
      { status: 500 }
    );
  }
} 