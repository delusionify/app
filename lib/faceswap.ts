interface FaceSwapInput {
  selfieUrl: string
  templateUrl: string
}

interface FaceSwapResult {
  imageUrl: string
  jobId: string
}

export async function performFaceSwap(input: FaceSwapInput): Promise<FaceSwapResult> {
  try {
    console.log('[FACESWAP] Starting face swap with Magic Hour API...')
    console.log('[FACESWAP] Selfie:', input.selfieUrl)
    console.log('[FACESWAP] Template:', input.templateUrl)

    const apiKey = process.env.MAGIC_HOUR_API_KEY
    console.log('[FACESWAP] API Key exists:', !!apiKey)

    if (!apiKey) {
      throw new Error('Magic Hour API key not configured')
    }

    const requestBody = {
      start_seconds: 0,
      end_seconds: 1,
      assets: {
        source_image_url: input.selfieUrl,
        target_image_url: input.templateUrl,
      }
    }

    console.log('[FACESWAP] Request body:', JSON.stringify(requestBody))

    // Call Magic Hour API for realistic face-swap
    console.log('[FACESWAP] Calling Magic Hour API v1...')
    const response = await fetch('https://api.magichour.ai/v1/face-swap', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    })

    console.log('[FACESWAP] Response status:', response.status)
    console.log('[FACESWAP] Response ok:', response.ok)

    if (!response.ok) {
      const responseText = await response.text()
      console.log('[FACESWAP] Error response:', responseText)
      try {
        const errorData = JSON.parse(responseText)
        throw new Error(`Magic Hour API error (${response.status}): ${errorData.message || responseText}`)
      } catch {
        throw new Error(`Magic Hour API error (${response.status}): ${responseText}`)
      }
    }

    const data = await response.json()
    console.log('[FACESWAP] Success response:', JSON.stringify(data))

    // Try different response field names
    const imageUrl = data.result_image_url || data.output_url || data.image_url || data.result?.image_url
    if (!imageUrl) {
      throw new Error('No output image from Magic Hour API. Response: ' + JSON.stringify(data))
    }

    console.log('[FACESWAP] Result image URL:', imageUrl)
    return {
      imageUrl: imageUrl,
      jobId: data.job_id || data.id || Date.now().toString(),
    }
  } catch (error) {
    console.error('[FACESWAP] Face swap error:', error)
    throw new Error(`Face swap failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}
