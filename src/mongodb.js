import { MongoClient } from "mongodb";
import { getSampleData } from "./data.js";
import 'dotenv/config';

const url = process.env.MONGO_DB_URL || "mongodb://localhost:27017/hotelDB";

let client = null;

async function connectToMongDB() {
  try {
    if (!client) {
      client = new MongoClient(url);
      await client.connect();
     // await loadData();
      console.log("Connected to MongoDBServer");
    }
  } catch (error) {
    console.log("error", error);
    throw new Error("Mongo DB Server Not Connected");
  }
}

function getDatabase(dbName = "hotelDB") {
  if (!client) {
    connectToMongDB();
  }
  return client.db(dbName);
}
async function loadData() {
    try {
        let db = getDatabase();
        let collection = db.collection("bookings");
        let totalDocuments = await collection.countDocuments();
        if (totalDocuments === 0) {
            let sampleData = getSampleData();
            await collection.insertMany(sampleData);
            console.log("Sample data inserted successfully.");
        }else{
            console.log("Sample Data Present");
        }    
    } catch (error) {
        console.error("Error:", error);
    }
}


export { connectToMongDB, getDatabase };
