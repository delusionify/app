import { auth } from '@clerk/nextjs/server'
import { supabaseServer } from '@/lib/supabase'
import { extractFaceEmbedding } from '@/lib/replicate'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { userId } = auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get form data with file
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Validate file type and size
    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'File must be an image' }, { status: 400 })
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'File size exceeds 10MB' }, { status: 400 })
    }

    // Upload to Supabase Storage using service role (bypasses RLS)
    const fileName = `${userId}-${Date.now()}.${file.name.split('.').pop()}`
    const { data: uploadData, error: uploadError } = await supabaseServer.storage
      .from('selfies')
      .upload(`${userId}/${fileName}`, file, { upsert: false })

    if (uploadError) {
      console.error('Upload error details:', uploadError)
      return NextResponse.json(
        { error: `Upload failed: ${uploadError.message || 'Unknown error'}`, details: uploadError },
        { status: 500 }
      )
    }

    // Get public URL
    const { data: urlData } = supabaseServer.storage
      .from('selfies')
      .getPublicUrl(`${userId}/${fileName}`)

    const publicUrl = urlData.publicUrl

    // Queue face extraction in background (non-blocking)
    // Don't await - let it process asynchronously
    extractFaceEmbedding(publicUrl).catch(error => {
      console.error('Background face extraction error:', error)
      // Silently fail - user can still proceed without embedding
    })

    // Return immediately with uploaded URL
    return NextResponse.json(
      {
        success: true,
        selfie_url: publicUrl,
        embedding: null, // Will be extracted in background
        embedding_error: null,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Failed to process upload' },
      { status: 500 }
    )
  }
}
