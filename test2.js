async function test() {
  const endpoints = [
    {
      url: 'https://api.magichour.ai/v1/face-swap',
      payload: {
        assets: [{
          type: 'image',
          source_image_url: 'http://localhost:3001/Image_library/yellow_ferrari_dubai.jpg',
          target_image_url: 'http://localhost:3001/Image_library/red_ferrari.jpg'
        }]
      }
    },
    {
      url: 'https://api.magichour.ai/image/face-swap',
      payload: {
        source_image_url: 'http://localhost:3001/Image_library/yellow_ferrari_dubai.jpg',
        target_image_url: 'http://localhost:3001/Image_library/red_ferrari.jpg'
      }
    }
  ];

  const apiKey = 'mhk_live_kyWiXWLq6tO9YllJsYIcXyxMLMZ9JRDHK9xuOP79iSNO96P2NAqQE6RbuOk8IGWtCZLOEd0fKb1pgp08';

  for (const test of endpoints) {
    console.log('\n[TEST]', test.url);
    try {
      const response = await fetch(test.url, {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(test.payload),
      });

      console.log('Status:', response.status);
      const text = await response.text();
      console.log('Response:', text.substring(0, 300));
    } catch (err) {
      console.error('Error:', err.message);
    }
  }
}

test();
