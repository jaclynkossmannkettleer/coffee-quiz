import { supabase } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { email, personality, coffee } = await request.json();

    if (!email || !personality) {
      return NextResponse.json(
        { error: 'Email and personality are required' },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from('quiz_results')
      .insert([{ email, personality, coffee }]);

    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json(
        { error: 'Failed to save result' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Server error:', error);
    return NextResponse.json(
      { error: 'Failed to save result' },
      { status: 500 }
    );
  }
}
