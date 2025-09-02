const { Pool } = require('pg');
require('dotenv').config();
const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
    max: 20,        // maximum 20 clients in the pool
    idleTimeoutMillis: 30000, // close idle clients after 30s
    connectionTimeoutMillis: 2000, // timeout if cannot connect in 2s with db server 
});

async function testConnection(){
   pool.connect((err, client, release) => {
  if (err) {
    return console.error('Connection failed:', err.stack);
  }
  console.log(' Connected!');
  release(); // give client back to pool
});
}
testConnection();
//  Create table if not exists
async function createTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      age INT,
      email VARCHAR(100) UNIQUE
    )
  `);
  console.log("Users table created (if not exists)");
}

// Insert user
async function insertUser(name, age, email) {
  await pool.query(
    'INSERT INTO users (name, age, email) VALUES ($1, $2, $3)',
    [name, age, email]
  );
  console.log(`Inserted user: ${name}`);
}

//  Read all users
async function getAllUsers() {
  const res = await pool.query('SELECT * FROM users');
  console.log(" All Users:", res.rows);
  return res.rows;
}

//  Update user
async function updateUser(id, newAge) {
  await pool.query(
    'UPDATE users SET age = $1 WHERE id = $2',
    [newAge, id]
  );
  console.log(`Updated user with ID ${id}, new age = ${newAge}`);
}

//  Delete user
async function deleteUser(id) {
  await pool.query(
    'DELETE FROM users WHERE id = $1',
    [id]
  );
  console.log(`Deleted user with ID ${id}`);
}

// Main function to test everything
async function main() {
  try {
    await createTable();
    await insertUser('Alice', 25, 'alice@example24.com');
    await insertUser('Bob', 30, 'bob@example4.com5');
    
    await getAllUsers();

    await updateUser(1, 26);

    await deleteUser(2);

    await getAllUsers();
  } catch (err) {
    console.error(' Error:', err);
  } finally {
    await pool.end();
  }
}

main();
