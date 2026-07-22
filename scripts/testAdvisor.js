(async () => {
  try {
    const res = await fetch('http://localhost:3000/api/ai/advisor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'How can I improve attendance?' })
    });
    const json = await res.json();
    console.log('Response:', json);
  } catch (err) {
    console.error('Test request failed:', err);
  }
})();
