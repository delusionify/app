async function test() {
  const payload = {
    source_image_url: "http://localhost:3001/Image_library/yellow_ferrari_dubai.jpg",
    target_image_url: "http://localhost:3001/Image_library/red_ferrari.jpg"
  };

  console.log('Testing https://api.magichour.ai/v1/face-swap');
  console.log('Payload:', JSON.stringify(payload));

  try {
    const response = await fetch('https://api.magichour.ai/v1/face-swap', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer mhk_live_kyWiXWLq6tO9YllJsYIcXyxMLMZ9JRDHK9xuOP79iSNO96P2NAqQE6RbuOk8IGWtCZLOEd0fKb1pgp08',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    console.log('Status:', response.status);
    const text = await response.text();
    console.log('Response:', text);
    
    try {
      const data = JSON.parse(text);
      console.log('Parsed:', JSON.stringify(data, null, 2));
      if (data.result_image_url || data.output_url || data.image_url) {
        console.log('SUCCESS! Image URL:', data.result_image_url || data.output_url || data.image_url);
      }
    } catch (e) {
      console.log('Could not parse response');
    }
  } catch (err) {
    console.error('Error:', err.message);
  }
}

test();
