const data = { name: 'Script User', email: 'scriptuser@example.com', password: 'Password123', role: 'student' };

fetch('http://localhost:5000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
})
  .then(async (res) => {
    console.log('Status:', res.status);
    const text = await res.text();
    console.log('Body:', text);
  })
  .catch((err) => {
    console.error('Error:', err);
  });
