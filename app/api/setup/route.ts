import { supabase } from '@/lib/supabase';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Note: Table creation should be done in Supabase dashboard
    // This endpoint just verifies the connection works
    const { data, error } = await supabase
      .from('quiz_results')
      .select('count')
      .limit(1);

    if (error && error.code === '42P01') {
      return NextResponse.json({
        message: 'Table does not exist. Please create it in Supabase dashboard.',
        sql: `CREATE TABLE quiz_results (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  personality VARCHAR(100) NOT NULL,
  coffee VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);`
      });
    }

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: 'Connection successful! Table exists.' });
  } catch (error) {
    console.error('Setup error:', error);
    return NextResponse.json(
      { error: 'Failed to connect to database' },
      { status: 500 }
    );
  }
}
