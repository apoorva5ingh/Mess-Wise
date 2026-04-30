/**
 * IoT Simulator for MessWise Smart Bin
 * mimics a bin sending food waste weight data to the backend.
 */

const MEALS = ['1', '2', '3', '4'];
// Test User ID (Note: In a real system, the bin identifies the user via RFID/QR)
const STUDENTS = ['student-1', 'student-2', 'student-3']; 

const logWaste = async () => {
  const userId = STUDENTS[Math.floor(Math.random() * STUDENTS.length)];
  const mealId = MEALS[Math.floor(Math.random() * MEALS.length)];
  const weight = Math.floor(Math.random() * 300); // 0g to 300g

  try {
    const response = await fetch('http://localhost:3001/api/waste', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: userId || 'student-1',
        mealId,
        weight,
        room: `Room ${Math.floor(Math.random() * 500) + 100}`
      })
    });

    const data = await response.json();
    console.log(`[IoT Bin] Logged ${weight}g for User ${userId}. Result:`, data);
  } catch (error) {
    console.error('[IoT Bin] Connection failed. Is backend running on :3001?');
  }
};

// Seed student
const createStudent = async () => {
    try {
        // Just for demo, we'll assume student exists in DB via seed
    } catch(e) {}
}

console.log('--- MessWise IoT Simulator Starting ---');
console.log('Sending waste data every 8 seconds...');

setInterval(logWaste, 8000);
logWaste();
