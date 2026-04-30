import axios from 'axios';

const API_URL = 'http://localhost:3000/api/iot/waste';
const MEAL_TYPES = ['Breakfast', 'Lunch', 'Snacks', 'Dinner'];

async function simulateWaste() {
  try {
    // Note: In this demo, we assume a student with ID 'alex' exists after first login
    // In a real scenario, the bin would identify the student via RFID/NFC
    // For simulation, we'll try to find a user first or just use a placeholder
    const userId = 'student-id-placeholder'; // This will be updated by the actual app usage
    
    const payload = {
      userId: 'alex-demo-id', // We'll hardcode a known demo ID or fetch one
      weightGrams: Math.floor(Math.random() * 300), // 0 to 300g
      mealType: MEAL_TYPES[Math.floor(Math.random() * MEAL_TYPES.length)],
    };

    console.log(`[IoT Sim] Sending data: ${JSON.stringify(payload)}`);
    const response = await axios.post(API_URL, payload);
    console.log(`[IoT Sim] Response: ${response.data.message}`);
  } catch (error: any) {
    console.error(`[IoT Sim] Error: ${error.message}`);
  }
}

// Run every 30 seconds
console.log('Starting IoT Waste Simulation...');
setInterval(simulateWaste, 30000);
simulateWaste();
