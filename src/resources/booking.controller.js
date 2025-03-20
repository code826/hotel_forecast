import moment  from "moment";
import { generateDateArray, getKeyValuePairForSelectFromArray, isDateInRange } from "../utils.js";
import { getRoomDataTotal } from "../data.js";
import BookingRepository from "./booking.repository.js";
import { getBedTypes, getBedTypesAsArray, getBookingStatus, getCompanyNames, getRoomTypes, getRoomTypesAsArray, isValidBedType, isValidBookingStatus, isValidCompanyName, isValidRoomType } from "./booking.model.js";
import { ApplicationError } from "../ApplicationError.js";

class BookingController{
    constructor(){
        this.repository = new BookingRepository();
    }
    async  getTheForecastStats(req,res,next) {
      try {
        let { startDate, endDate, company } = req.query;
  
      // Validate required parameters
      if (!startDate || !endDate || !company) {
        return res.status(400).json({
          success: false,
          message: "Missing required parameters: startDate, endDate, or company",
        });
      }
      let companyName = company;
  
        let totalData = {};
        // Validate startDate and endDate using moment.js
        if (!moment(startDate, "YYYY-MM-DD", true).isValid()) {
          return res.status(400).json(
            { success: false, reason: "Invalid start date format. Use YYYY-MM-DD" }
          );
        }
        if (!moment(endDate, "YYYY-MM-DD", true).isValid()) {
          return res.status(400).json(
            { success: false, reason: "Invalid end date format. Use YYYY-MM-DD" }
          );
        }
      
        // Check if endDate is after startDate
        if (moment(endDate).isBefore(moment(startDate))) {
          return res.status(400).json(
            { success: false, reason: "End date must be after or equal to start date" }
          );
        }
      
        // Validate companyName (should not be empty)
        if(!isValidCompanyName(companyName)){
          return res.status(400).json(
            { success: false, reason: "Company name cannot be empty" }
          );
        }
  
        let resp = await this.repository.getBookingData(startDate,endDate,companyName);

        let bookingDataAsArray = resp['data'];
        let dateArray = generateDateArray(startDate,endDate);
        let bookingData = {};
        dateArray.map((item) =>{
          bookingData[item] = [];
        });
  
        //datewise i have the data
        //apply filter on the frontend
        for(let i=0;i<bookingDataAsArray.length;i++){
          let item = bookingDataAsArray[i];
          for(let j=0;j<dateArray.length;j++){
            let date = dateArray[j];
              if( isDateInRange(date,item['check_in_date'],item['check_out_date'])){
                if(!bookingData[date]){
                  bookingData[date] = [];
                }
                bookingData[date].push(item);
              }
          }
  
        }
        //TODO need to pass company name based ont hat get the totalData
        let totalHotelData = getRoomDataTotal("staayzHotel");
        let totalSample = {
          'rooms': 0,
          'occupied':0,
          'arrival':0,
          'departure':0,
          'ooo':0,
          'available': 0,
          'occupancy':0
        };

        for(let i = 0;i<dateArray.length;i++){
          let date = dateArray[i];
          totalData[date] = {
            'total' :{
              ... totalSample
            }
          }

          totalData[date]['total']['rooms'] = totalHotelData['total'];

          const roomTypes = getRoomTypesAsArray();
          for(let j = 0;j<roomTypes.length;j++){
            let roomType = roomTypes[j];
            totalData[date][roomType] = {
              'total' :{
                ... totalSample
              }
            }
            totalData[date][roomType]['total']['rooms'] = totalHotelData[roomType]['total'];


            let bedTypes = getBedTypesAsArray();
            for(let k = 0;k<bedTypes.length;k++){
              let bedType = bedTypes[k];
              totalData[date][roomType][bedType] = {
                'total' :{
                  ... totalSample
                }
              }
              totalData[date][roomType][bedType]['total']['rooms'] = totalHotelData[roomType][bedType];
            }
          }
        }
        
        for(let date in bookingData){
          for(let i=0;i<bookingData[date].length;i++){
            let item = bookingData[date][i];
            
            if(item['booking_status'] == "confirmed"){
              if(moment(date).isBefore(moment(item['check_out_date']))){
                totalData[date][item['room_type']][item['bed_type']]['total']['occupied']++;
                totalData[date][item['room_type']]['total']['occupied']++;
                totalData[date]['total']['occupied']++;
              }
              
              if(moment(item['check_in_date']).isSame(moment(date))){
                totalData[date][item['room_type']][item['bed_type']]['total']['arrival']++;
                totalData[date][item['room_type']]['total']['arrival']++;
                totalData[date]['total']['arrival']++;
              }
  
              if(moment(item['check_out_date']).isSame(moment(date))){
                totalData[date][item['room_type']][item['bed_type']]['total']['departure']++;
                totalData[date][item['room_type']]['total']['departure']++;
                totalData[date]['total']['departure']++;
              }
            }
  
            if(item['booking_status'] == 'ooo'){
              totalData[date][item['room_type']][item['bed_type']]['total']['ooo'] +=1;
              totalData[date][item['room_type']]['total']['ooo']++;
              totalData[date]['total']['ooo']++;
            }
  
          }
        }
  
        // function to calculate the available and occpancy %
        for(let date in totalData){
           totalData[date]['total']['available'] = totalData[date]['total']['rooms']  - (totalData[date]['total']['occupied'] + totalData[date]['total']['ooo']);
           totalData[date]['total']['occupancy'] = ((totalData[date]['total']['occupied'] ) / ( totalData[date]['total']['rooms'])*100).toFixed(2) + "%";
           
           for(let room_type in totalData[date]){
            if(room_type == 'total'){
              continue;
            }
            totalData[date][room_type]['total']['available'] = totalData[date][room_type]['total']['rooms']  -(totalData[date][room_type]['total']['occupied'] + totalData[date][room_type]['total']['ooo']);
            totalData[date][room_type]['total']['occupancy'] = ((totalData[date][room_type]['total']['occupied']) / ( totalData[date][room_type]['total']['rooms'])*100).toFixed(2) + "%";
            
            for(let bed_type in totalData[date][room_type]){
              if(bed_type == 'total'){
                continue;
              }
              totalData[date][room_type][bed_type]['total']['available'] = totalData[date][room_type][bed_type]['total']['rooms'] - (totalData[date][room_type][bed_type]['total']['occupied'] + totalData[date][room_type][bed_type]['total']['ooo']);
              totalData[date][room_type][bed_type]['total']['occupancy'] = ((totalData[date][room_type][bed_type]['total']['occupied']) / ( totalData[date][room_type][bed_type]['total']['rooms'])*100).toFixed(2) + "%";;
            }
  
           } 
        }
  
        return res.status(200).json({
          success:true,
          data :{
            'bookingData' :bookingData,
            'totalData' : totalData
          }
        });
        
      } catch (error) {
           next(error);
      }
    }
    async  createBooking(req,res,next) {
      try {
        let {guest_name,company_name,check_in_date,check_out_date,booking_status,room_type,bed_type,reason,room_no} = req.body;
        
        if(!isValidBookingStatus(booking_status)){
            return res.status(400).json({
              success:false,
              message:'Booking Status Is Not Valid Value'
            })
        }
  
        if(!isValidCompanyName(company_name)){
          return res.status(400).json({
            success:false,
            message:'Company Name Is Not Valid Value'
          })
        }
  
        if(!isValidRoomType(room_type)){
          return res.status(400).json({
            success:false,
            message:'Room Type Is Not Valid Value'
          })
        }
  
        if(!isValidBedType(bed_type)){
          return res.status(400).json({
            success:false,
            message:'Bed Type Is Not Valid Value'
          })
        }
        if (room_no === "" || room_no === null || room_no === undefined) {
          return res.status(400).json({
            success: false,
            message: "Please Mention A Valid Room Number"
          });
        }
        
        room_no = Number(room_no);
        
        if (!Number.isInteger(room_no) || Number.isNaN(room_no)) {     
          return res.status(400).json({
            success: false,
            message: "Please Mention A Valid Room Number"
          });
        }

        if (!moment(check_in_date, "YYYY-MM-DD", true).isValid() || 
        !moment(check_out_date, "YYYY-MM-DD", true).isValid()) {
          return res.status(400).json({
            success:false,
            message: "Invalid date format. Use YYYY-MM-DD"
          })
        }

    // Ensure check-in date is before or equal to check-out date
        if (moment(check_in_date).isAfter(moment(check_out_date))) {
          return res.status(400).json({
            success:false,
            message: "Check In Date Should Be Before Check Out Date"
          })
        }
  
        if(booking_status === 'ooo'){
          if (typeof reason !== "string" || reason.trim() === "") {           
            return res.status(400).json({
              success: false,
              message: "Please Mention A Valid Reason"
            });
          }
          if(guest_name){
            return res.status(400).json({
              success: false,
              message: "Guest Name Not Required"
            });
          }
          guest_name = "";
        }
  
        if(booking_status == "confirmed" || booking_status == "cancelled"){
          if(!guest_name || typeof guest_name !== 'string'){
            return res.status(400).json({
              success: false,
              message: "Guest Name Is Invalid"
            });
          }
        }
  
        let dataToInsert = {
          guest_name:guest_name,
          company_name:company_name,
          check_in_date:check_in_date,
          check_out_date:check_out_date,
          booking_status:booking_status,
          room_type:room_type,
          bed_type:bed_type,
          reason:reason,
          room_no:room_no
        }
  
        let resp = await this.repository.setBookingData(dataToInsert);
        return res.status(200).json({
            success:true,
            data: {
              _id : resp.data.id
            }
          }
        );
        
      } catch (error) {
        next(error);
      }
   
    }

    async getBookingData(req,res,next){
      try {
        let { startDate, endDate, company,bookingStatus } = req.query;
  
        // Validate required parameters
        if (!startDate || !endDate || !company) {
          throw new ApplicationError("Missing required parameters: startDate, endDate, or company",400);
        }
        let companyName = company;
    
          // Validate startDate and endDate using moment.js
        if (!moment(startDate, "YYYY-MM-DD", true).isValid()) {
          throw new ApplicationError("Invalid start date format. Use YYYY-MM-DD",400);
        }
        if (!moment(endDate, "YYYY-MM-DD", true).isValid()) {
          throw new ApplicationError( "Invalid end date format. Use YYYY-MM-DD" ,400);
        }
      
        // Check if endDate is after startDate
        if (moment(endDate).isBefore(moment(startDate))) {
          throw new ApplicationError("End date must be after or equal to start date",400);
        }
      
        // Validate companyName (should not be empty)
        if(!isValidCompanyName(companyName)){
          throw new ApplicationError("Company name cannot be empty",400);
        }
        if(!isValidBookingStatus(bookingStatus)){
          throw new ApplicationError("Booking Status Is Not Valid",400);
        }
  
        let resp = await this.repository.getBookingData(startDate,endDate,companyName,bookingStatus);
        return res.status(200).json({
          success : true,
          data:resp['data']
        });

      } catch (error) {
        console.log('error',error);
        next(error);
      }
    }

    async updateBooking(req, res, next) {

      try {
        const {_id} = req.params;
        let {guest_name,company_name,check_in_date,check_out_date,booking_status,room_type,bed_type,reason,room_no} = req.body;
        
        if (!_id) {
          throw new ApplicationError("Booking ID (_id) is required");
        }
    
        // Fetch existing booking data
        let resp = await this.repository.getBookingDataById(_id);
        if (!resp['success']) {
          throw new ApplicationError("Booking not found");
        }
  
        if(!isValidBookingStatus(booking_status)){
          throw new ApplicationError('Booking Status Is Not Valid Value');
        }
  
        if(!isValidCompanyName(company_name)){
          throw new ApplicationError('Company Name Is Not Valid Value');
        }
  
        if(!isValidRoomType(room_type)){
          throw new ApplicationError('Room Type Is Not Valid Value');
        }
  
        if(!isValidBedType(bed_type)){
          throw new ApplicationError('Bed Type Is Not Valid Value');
        }

        if (room_no === "" || room_no === null || room_no === undefined) {
          return res.status(400).json({
            success: false,
            message: "Please Mention A Valid Room Number"
          });
        }
        
        room_no = Number(room_no);
        
        if (!Number.isInteger(room_no) || Number.isNaN(room_no)) {     
          return res.status(400).json({
            success: false,
            message: "Please Mention A Valid Room Number"
          });
        }
    
        if (!moment(check_in_date, "YYYY-MM-DD", true).isValid() || 
        !moment(check_out_date, "YYYY-MM-DD", true).isValid()) {
          throw new ApplicationError("Invalid date format. Use YYYY-MM-DD");
        }

    // Ensure check-in date is before or equal to check-out date
        if (moment(check_in_date).isAfter(moment(check_out_date))) {
          throw new ApplicationError("Check In Date Should Be Before Check Out Date");
        }
  
        if(booking_status === 'ooo'){
          if (typeof reason !== "string" || reason.trim() === "") {  
            throw new ApplicationError("Please Mention A Valid Reason");
          }

          if(guest_name){
            throw new ApplicationError("Guest Name Not Required");
          }
          guest_name = "";
        }
  
        if(booking_status == "confirmed" || booking_status == "cancelled"){

          if(!guest_name || typeof guest_name !== 'string'){
            throw new ApplicationError( "Guest Name Is Invalid");
          }
        }
  
        let dataToUpdate = {
          guest_name:guest_name,
          company_name:company_name,
          check_in_date:check_in_date,
          check_out_date:check_out_date,
          booking_status:booking_status,
          room_type:room_type,
          bed_type:bed_type,
          reason:reason,
          room_no:room_no
        }
  
         resp = await this.repository.updateBookingData(_id,dataToUpdate);

        return res.status(200).json({
            success:true,
            data:"Successfully Updated !!"
          }
        );
        
      } catch (error) {
        next(error);
      }
    }
    
    async getBookingDataById(req, res, next) {
      try {
        const { _id } = req.params;
    
        if (!_id) {
          throw new ApplicationError("Booking ID (_id) is required");
        }
    
        // Fetch existing booking data
        let resp = await this.repository.getBookingDataById(_id);
        
        if (!resp['success']) {
          throw new ApplicationError("Booking not found");
        }
        let bookingData = resp.data;

        return res.status(200).json({
          success: true,
          data: bookingData,
        });
    
      } catch (error) {
        next(error);
      }
    }
    

    async  getSelectOptionData(req,res,next) {
     
      try {
        let resp = await this.repository.getAllCompanyNames();
        if(!resp['success']){
          throw new ApplicationError("Not Able To Fetch Options Data",503);
        }
        let companyNamesData = resp['data'];

        let companyNames = getKeyValuePairForSelectFromArray(companyNamesData);
        return res.status(200).json(
          {
            success:true,
            data:{
              companyNames: companyNames,
              bookingStatuses: getBookingStatus(),
              roomTypes: getRoomTypes(),
              bedTypes: getBedTypes()
            }
          }
        ); 
      }catch (error) {
        next(error);
      }
    }
    async deleteBooking(req,res){
      try {
        const { _id } = req.params;
    
        if (!_id) {
          throw new ApplicationError("Booking ID (_id) is required");
        }
    
        // Fetch existing booking data
        let bookingData = await this.repository.deleteBookingDataById(_id);
        
        if (!bookingData['success']) {
          throw new ApplicationError("Booking not Deleted");
        }

        return res.status(200).json({
          success: true,
          message: "Booking Deleted Successfully",
        });
    
      } catch (error) {
        next(error);
      }
    }
}

export default BookingController;

