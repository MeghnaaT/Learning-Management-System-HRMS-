const sql = require('mssql');


const config = {
    user: 'interns',
    password: '12345678',
    server: '127.0.0.1', // Using the IP address is more reliable than 'laptop-469'
    database: 'FormDB',
    port: 1433, // Explicitly define the port
    options: {
        encrypt: false, 
        trustServerCertificate: true 
    }
};

const poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        console.log('Connected to MSSQL');
        return pool;
    })
    .catch(err => console.log('Database Connection Failed! Bad Config: ', err));

module.exports = { sql, poolPromise };