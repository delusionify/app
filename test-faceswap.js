async function testFaceSwap() {
  try {
    console.log('[TEST] Starting face-swap test with Magic Hour API...');
    
    // Use absolute URLs - test with our Image_library
    const selfieUrl = 'http://localhost:3001/Image_library/yellow_ferrari_dubai.jpg';
    const templateUrl = 'http://localhost:3001/Image_library/red_ferrari.jpg';
    
    const apiKey = 'mhk_live_kyWiXWLq6tO9YllJsYIcXyxMLMZ9JRDHK9xuOP79iSNO96P2NAqQE6RbuOk8IGWtCZLOEd0fKb1pgp08';
    
    console.log('[TEST] Selfie URL:', selfieUrl);
    console.log('[TEST] Template URL:', templateUrl);
    console.log('[TEST] Calling Magic Hour API...');
    
    const response = await fetch('https://api.magichour.ai/api/face-swap', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        source_image_url: selfieUrl,
        target_image_url: templateUrl,
      }),
    });
    
    console.log('[TEST] Response Status:', response.status);
    const text = await response.text();
    console.log('[TEST] Response Body:', text);
    
    try {
      const data = JSON.parse(text);
      if (data.result_image_url) {
        console.log('[TEST] ✅ SUCCESS!');
        console.log('[TEST] Result Image URL:', data.result_image_url);
      } else {
        console.log('[TEST] Response data:', JSON.stringify(data, null, 2));
      }
    } catch (e) {
      console.log('[TEST] Could not parse JSON response');
    }
    
  } catch (error) {
    console.error('[TEST] Error:', error.message);
  }
}

testFaceSwap();
