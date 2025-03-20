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
        let resp = await collection.updateMany(
          { room_no: { $type: "string" } }, // Find documents where room_no is a string
          [{
            $set: {
              room_no: {
                $cond: {
                  if: { $regexMatch: { input: "$room_no", regex: "^[0-9]+$" } }, // Check if it's a valid integer
                  then: { $toInt: "$room_no" }, // Convert to integer
                  else: -1 // Set to -1 if not a valid number
                }
              }
            }
          }]
        ); 
        console.log('resp',resp);   
    } catch (error) {
        console.error("Error:", error);
    }
}


export { connectToMongDB, getDatabase };
