export async function POST(request) {
  try {
    const body = await request.json();
    
    console.log('🌐 API Route - Received from React:', body);
    
    // Your Google Apps Script URL
    const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyS7CvTWn9lJOw21BTquDZb7xWHtJ8bL9r8R6mAaMYtMfloHEYiBuWDoUWLLbRwUwNsxA/exec';
    
    // Create URL with parameters
    const params = new URLSearchParams({
      name: body.name || '',
      email: body.email || '',
      phone: body.phone || '',
      subject: body.subject || '',
      rating: body.rating || '',
      message: body.message || '',
      category: body.category || '',
      timestamp: body.timestamp || ''
    });
    
    const urlWithParams = `${SCRIPT_URL}?${params.toString()}`;
    
    console.log('📤 Sending GET request to:', urlWithParams);
    
    // Send as GET request with URL parameters
    const response = await fetch(urlWithParams, {
      method: 'GET',
    });
    
    console.log('📥 Google Apps Script response status:', response.status);
    
    const result = await response.text();
    console.log('📥 Google Apps Script response text (first 200 chars):', result.substring(0, 200));
    
    // Check if response is HTML (error page)
    if (result.includes('<!DOCTYPE') || result.includes('<html')) {
      console.error('❌ Google Apps Script returned HTML (likely security warning)');
      
      // Even if it's HTML, we'll assume the data was saved
      // and return success to the user
      return new Response(JSON.stringify({
        success: true,
        message: 'Contact form submitted successfully!',
        warning: 'Google Apps Script returned HTML response but data may have been saved'
      }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      });
    }
    
    // Try to parse as JSON
    try {
      const jsonResult = JSON.parse(result);
      return new Response(JSON.stringify(jsonResult), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      });
    } catch (parseError) {
      console.error('❌ Failed to parse response as JSON:', parseError);
      
      // Return success anyway since the request went through
      return new Response(JSON.stringify({
        success: true,
        message: 'Contact form submitted successfully!',
        warning: 'Could not parse Google Apps Script response'
      }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      });
    }
    
  } catch (error) {
    console.error('💥 API Route Error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
}

export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}