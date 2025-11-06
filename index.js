require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const ex = express();

const port = process.env.PORT;

const dbHost = process.env.HOST;
const dbUser = process.env.USER;
const dbPort = process.env.DB_PORT;
const dbPassword = process.env.PASSWORD;

const connection = new Pool({
	host: dbHost,
	user: dbUser,
	port: dbPort,
	password: dbPassword,
	database: "222-nuve-db"
});

connection.connect().then(( ) => console.log("Connected to the database")).catch(() => console.log("Cound not connect to database"));

ex.use(cors());
ex.use(express.json());
ex.use(cors({
    origin: "https://222-nuve.vercel.app",
    methods: ['GET', 'POST'],
    credentials: true
}));

// Root route testing
ex.get('/', (req, res) => {
    res.send("Server is running!");
});

// Ping server to get ready for requests
ex.get("/ping", (req, res) => {
  	res.status(200).json({ status: "ok" });
});

// Create new bookings
ex.post('/booking', async (req, res) => {
	const { name, email, session, member, date, time } = req.body;
	
	if (!name || !email || !session || !member || !date || !time) {
		return res.status(400).json({ error: 'Missing required booking information.' });
	}
	
	// Generate a unique booking code
	const bookingCode = Math.random().toString(36).substr(2, 10);

	try {
        const result = await connection.query(
            `INSERT INTO bookings (name, email, session, member, date, time, code)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING *`,
            [name, email, session, member, date, time, bookingCode]
        );

        return res.status(201).json({
			message: "Booking created!",
			bookingCode,
		});
    } catch (err) {
        console.error('Database insert error:', err);
        return res.status(500).json({ error: 'Failed to save booking to database.' });
    }
});

ex.get('/find-booking', async (req, res) => {
	const { code } = req.query;

	if (!code) {
		return res.status(400).json({ error: 'No booking code received' });
	}

	try {
		const result = await connection.query(
			`SELECT * FROM bookings WHERE code = $1`,
			[code]
		);

		if (result.rows.length === 0) {
			return res.status(404).json({ error: 'Booking not found' });
		}
		
		return res.status(200).json({ booking: result.rows[0] });
	} catch (err) {
		console.error('Database lookup error:', err);
		return res.status(500).json({ error: 'Failed to find booking in database' });
	}
});

ex.get('/booking-data', async (req, res) => {
	const { code } = req.query;

	if (!code) {
		return res.status(400).json({ error: 'No booking code received' });
	}

	try {
		const result = await connection.query(
			`SELECT * FROM bookings WHERE code = $1`,
			[code]
		);

		if (result.rows.length === 0) {
			return res.status(404).json({ error: 'Booking not found' });
		}

		return res.status(200).json({ booking: result.rows[0] });
	} catch (err) {
		console.error('Database lookup error:', err);
		return res.status(500).json({ error: 'Failed to find booking in database' });
	}
});

ex.listen(port, () => {
    console.log(`Server is listening on port ${port}`);
});



