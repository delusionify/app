async function testMagicHour() {
  try {
    console.log('[DEBUG] Testing Magic Hour API endpoints...');
    
    const apiKey = 'mhk_live_kyWiXWLq6tO9YllJsYIcXyxMLMZ9JRDHK9xuOP79iSNO96P2NAqQE6RbuOk8IGWtCZLOEd0fKb1pgp08';
    
    // Try different endpoints
    const endpoints = [
      'https://api.magichour.ai/api/face-swap',
      'https://api.magichour.ai/face-swap',
      'https://api.magichour.ai/v1/face-swap',
      'https://magichour.ai/api/face-swap',
    ];
    
    for (const endpoint of endpoints) {
      console.log(\n[DEBUG] Testing: \);
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Authorization': \Bearer \\,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            source_image_url: 'http://example.com/source.jpg',
            target_image_url: 'http://example.com/target.jpg',
          }),
        });
        
        console.log(  Status: \);
        const text = await response.text();
        console.log(  Response: \);
      } catch (e) {
        console.log(  Error: \);
      }
    }
    
  } catch (error) {
    console.error('Test error:', error);
  }
}

testMagicHour();
