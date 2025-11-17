// Sir, I used this approach in my previous project while working on the college management system.


import mysql from "mysql2/promise";

class Database {
  private pool!: mysql.Pool;
  static instance: Database | null = null;

  constructor() {
    if (Database.instance) {
      return Database.instance;
    }

    this.pool = mysql.createPool({
      host: "localhost",
      user: "admin",
      password: "admin4321",
      database: "invoice_db",
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });

    Database.instance = this;
  }

  static getInstance() {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  getConnection() {
    return this.pool;
  }
}

export default Database;

