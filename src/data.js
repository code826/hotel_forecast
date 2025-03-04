const roomDataTotal = {
  staayzHotel: {
    budgetRooms: {
      kingBed: 0,
      queenBed: 0,
      twinBed: 0,
      total: 0
    },
    standardRooms: {
      kingBed: 24,
      queenBed: 0,
      twinBed: 24,
      total: 48
    },
    deluxRooms: {
      kingBed: 0,
      queenBed: 0,
      twinBed: 0,
      total: 0
    },
    clubRooms: {
      kingBed: 0,
      queenBed:0,
      twinBed: 0,
      total: 0
    },
    familyRoom: {
      kingBed: 0,
      queenBed: 0,
      twinBed: 0,
      total: 0
    },
    suite1: {
      kingBed: 0,
      queenBed: 0,
      twinBed: 0,
      total: 0
    },
    suite2: {
      kingBed: 0,
      queenBed: 0,
      twinBed: 0,
      total: 0
    },
    suite3: {
      kingBed: 0,
      queenBed: 0,
      twinBed: 0,
      total: 0
    },

    total: 48
  }
};

const sampleData = [
    // Budget Rooms
    {
      guest_name: "John Doe",
      company_name: "wecheckin",
      check_in_date: "2024-01-03",
      check_out_date: "2024-01-05",
      booking_status: "confirmed",
      room_type: "budgetRooms",
      bed_type: "king_bed",
      room_no: "1A"
    },
    {
      guest_name: "Alice Johnson",
      company_name: "wecheckin",
      check_in_date: "2024-01-05",
      check_out_date: "2024-01-08",
      booking_status: "confirmed",
      room_type: "budgetRooms",
      bed_type: "queen_bed",
      room_no: "2A"
    },
    {
      guest_name: "Robert Brown",
      company_name: "wecheckin",
      check_in_date: "2024-01-07",
      check_out_date: "2024-01-09",
      booking_status: "confirmed",
      room_type: "budgetRooms",
      bed_type: "twin_bed",
      room_no: "3A"
    },
  
    // Standard Rooms
    {
      guest_name: "Jane Smith",
      company_name: "wecheckin",
      check_in_date: "2024-01-04",
      check_out_date: "2024-01-06",
      booking_status: "cancelled",
      room_type: "standardRooms",
      bed_type: "king_bed",
      room_no: "4A"
    },
    {
      guest_name: "Vikas",
      company_name: "wecheckin",
      check_in_date: "2024-01-05",
      check_out_date: "2024-01-07",
      booking_status: "confirmed",
      room_type: "standardRooms",
      bed_type: "twin_bed",
      room_no: "5A"
    },
    {
      guest_name: "Michael Scott",
      company_name: "wecheckin",
      check_in_date: "2024-01-06",
      check_out_date: "2024-01-09",
      booking_status: "confirmed",
      room_type: "standardRooms",
      bed_type: "queen_bed",
      room_no: "6A"
    },
  
    // Deluxe Rooms
    {
      guest_name: "",
      company_name: "wecheckin",
      check_in_date: "2024-01-05",
      check_out_date: "2024-01-07",
      booking_status: "OOO",
      room_type: "deluxRooms",
      bed_type: "twin_bed",
      room_no: "7A",
      reason: "Maintenance"
    },
    {
      guest_name: "Emily Clark",
      company_name: "wecheckin",
      check_in_date: "2024-01-08",
      check_out_date: "2024-01-10",
      booking_status: "confirmed",
      room_type: "deluxRooms",
      bed_type: "king_bed",
      room_no: "8A"
    },
    {
      guest_name: "Chris Evans",
      company_name: "wecheckin",
      check_in_date: "2024-01-09",
      check_out_date: "2024-01-12",
      booking_status: "cancelled",
      room_type: "deluxRooms",
      bed_type: "queen_bed",
      room_no: "9A"
    }
  ];
  

export function getRoomDataTotal(hotelName){
    return roomDataTotal[hotelName];
}

export function getSampleData(){
    return sampleData;
}

export function getTotalRoomForBedAndRoom(roomType,bedType,hotelName="staayzHotel"){
  if(roomDataTotal && roomDataTotal[hotelName] && roomDataTotal[hotelName][roomType] && roomDataTotal[hotelName][roomType][bedType]){
    return roomDataTotal[hotelName][roomType][bedType];
  }
  return 0;
}


	
