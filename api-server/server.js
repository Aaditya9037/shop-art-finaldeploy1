const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');
const app = express();
const PORT = 3001;

// Initialize Firebase Admin SDK
// IMPORTANT: Replace './path/to/your/firebase-service-account.json' with the actual absolute path to your downloaded JSON file.
// In a production environment, consider loading these credentials more securely, e.g., from environment variables.
const serviceAccount = require('C:/Users/hp/Desktop/firebase-service-account.json'); // Path to your Firebase service account key

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

app.use(cors());
app.use(express.json());

// Function to generate dummy orders
const generateDummyOrders = () => {
  const orders = [];
  const today = new Date();

  for (let i = 0; i < 50; i++) { // Generate 50 dummy orders
    const orderDate = new Date(today);
    orderDate.setDate(today.getDate() - Math.floor(Math.random() * 60)); // Orders within the last 60 days

    const numItems = Math.floor(Math.random() * 5) + 1; // 1 to 5 items per order
    const cart = [];
    let totalPrice = 0;

    for (let j = 0; j < numItems; j++) {
      const price = parseFloat((Math.random() * 100 + 10).toFixed(2)); // Item price between 10 and 110
      cart.push({
        id: j + 1,
        name: `Product ${Math.floor(Math.random() * 20) + 1}`,
        price: price,
      });
      totalPrice += price;
    }

    orders.push({
      id: i + 1,
      createdAt: orderDate.toISOString(),
      cart: cart,
      totalPrice: parseFloat(totalPrice.toFixed(2)),
    });
  }
  return orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); // Sort by date descending
};

let dummyOrders = generateDummyOrders();

app.post('/api/signup', async (req, res) => {
  const { username, email, password, phone, specialKey, role } = req.body;

  if (role === 'seller') {
    if (!specialKey) {
      return res.status(400).json({ message: 'Special key is required for seller registration.' });
    }

    try {
      const keyDocRef = db.collection('sellerSignupKeys').doc(specialKey);
      const doc = await keyDocRef.get();

      if (!doc.exists) {
        return res.status(403).json({ message: 'No matching key.' });
      }

      // Key is valid, delete it after use
      await keyDocRef.delete();

    } catch (error) {
      console.error('Error verifying special key:', error);
      return res.status(500).json({ message: 'Server error during key verification.' });
    }
  }

  // In a real application, you would save the user to a database here.
  // For this dummy server, we'll just simulate success.
  console.log(`User signed up: ${username}, ${email}, Role: ${role}`);
  res.status(200).json({ message: 'User registered successfully.' });
});

app.get('/api/orders', (req, res) => {
  res.json(dummyOrders);
});

app.patch('/api/orders', (req, res) => {
  const { id, delivered, rejected } = req.body;
  const orderIndex = dummyOrders.findIndex(order => order.id === id);

  if (orderIndex > -1) {
    if (delivered !== undefined) {
      dummyOrders[orderIndex].delivered = delivered;
    }
    if (rejected !== undefined) {
      dummyOrders[orderIndex].rejected = rejected;
    }
    res.json(dummyOrders[orderIndex]);
  } else {
    res.status(404).json({ message: 'Order not found' });
  }
});

app.listen(PORT, () => {
  console.log(`API server listening on port ${PORT}`);
});
