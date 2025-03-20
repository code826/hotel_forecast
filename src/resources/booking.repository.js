import { ObjectId } from "mongodb";
import { ApplicationError } from "../ApplicationError.js";
import { getDatabase } from "../mongodb.js";

class BookingRepository{
    constructor(){
        this.collectionName = 'bookings';
    }
    async getBookingData(startDate, endDate, companyName = 'all',bookingStatus = 'all') {     
      try {
          let db = getDatabase();
          const collection = db.collection(this.collectionName);
  
          // Base query
          let query = {
              check_in_date: { $lte: endDate }, // Booking starts before or within the range
              check_out_date: { $gte: startDate } // Booking ends after or within the range
          };
  
          // Apply company name filter only if it's not 'all'
          if (companyName !== 'all') {
              query.company_name = companyName;
          }
          if (bookingStatus !== 'all') {
            query.booking_status = bookingStatus;
        }
  
          const result = await collection.find(query)
              .sort({ check_in_date: 1,room_no : 1 })
              .toArray();
  
          return { success: true, data: result };
      } catch (error) {
          console.log('error', error);
          throw new ApplicationError("Unexpected Error Occurred");
      }
  }  
    async setBookingData(data){
        try {
            let db = getDatabase();
            const collection = db.collection(this.collectionName);
            const result = await collection.insertOne(data);
            if(!result.acknowledged || !result.insertedId){
              throw new ApplicationError("Unable To Save"); 
            }
            result.id = result.insertedId.toString();
            return { success: true, data: result };
            } catch (error) {
              console.log('error',error);
              throw new ApplicationError("Unexpected Error Occur");
        }
    }
    async getBookingDataById(_id){
      try {
        let db = getDatabase();
        const collection = db.collection(this.collectionName);
    
        const result = await collection.findOne({ _id: new ObjectId(_id)});

        return { success: true, data: result };
    
      } catch (error) {
        console.log('error',error);
        throw new ApplicationError("Unexpected Error Occur");
      }
    }
    async updateBookingData(_id, updatedData) {
      try {
        let db = getDatabase();
        const collection = db.collection(this.collectionName);    
        const result = await collection.findOneAndUpdate(
          { _id: new ObjectId(_id) }, 
          { $set: updatedData },
          { returnDocument: 'after' } // This is equivalent to {new: true} in Mongoose
        );
        
        return { success: true, data: result };
        
      } catch (error) {
        console.log('error', error);
        throw new ApplicationError("Unexpected Error Occurred: " + error.message);  
      }
    }
    async  deleteBookingDataById(_id) {
      try {
        let db = getDatabase();
        const collection = db.collection(this.collectionName);
      
        const result = await collection.deleteOne({ _id: new ObjectId(_id) });
      
        if (result.deletedCount === 0) {
          throw new ApplicationError("Booking not found or already deleted.");
        }
      
        return { success: true, message: "Booking deleted successfully" };
        
      } catch (error) {
        console.log('error',error);
        throw new ApplicationError("Unexpected Error Occur"); 
      }
    }
    async getAllCompanyNames(){
      try {
        let db = getDatabase();
        const collection = db.collection(this.collectionName);
        const data = await collection.distinct("company_name");

        return {success:true,data:data};

      } catch (error) {
        console.log('error',error);
        throw new ApplicationError("Unexpected Error Occur"); 
        
      }
    }
}

export default BookingRepository;