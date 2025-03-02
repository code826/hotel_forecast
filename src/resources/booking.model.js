const roomTypes = {
    budgetRooms: "Budget Rooms",
    standardRooms: "Standard Rooms",
    deluxRooms: "Delux Rooms",
    clubRooms: "Club Rooms",
    familyRoom: "Family Room",
    suite1: "Suite 1",
    suite2: "Suite 2",
    suite3: "Suite 3"
  };

const bedTypes = {
    kingBed: "King Bed",
    queenBed: "Queen Bed",
    twinBed: "Twin Bed"
};


const bookingStatus = {
    confirmed: "Confirmed",
    cancelled: "Cancelled",
    ooo: "OOO - Out Of Order"
};

const companyNames = {
    'wecheckin':'We Check In'
}

export function isValidRoomType(roomTypeVal) {
    return roomTypes.hasOwnProperty(roomTypeVal);
}
 
export function isValidBedType(bedTypeVal) {
    return bedTypes.hasOwnProperty(bedTypeVal);
}

export function isValidBookingStatus(bookingStatusVal) {
    return bookingStatus.hasOwnProperty(bookingStatusVal);
}


export function isValidCompanyName(companyNameVal) {
     if (typeof companyNameVal !== "string" || companyNameVal.trim() === "") {  
                return false;
    }
    return true;
    // return companyNames.hasOwnProperty(companyNameVal);
}

export function getBookingStatus(){
    return bookingStatus;
}

export function getCompanyNames(){
    return companyNames;
}
export function getRoomTypes(){
    return roomTypes;
}
export function getBedTypes(){
    return bedTypes;
}

export function getRoomTypesAsArray(){
    return Object.keys(roomTypes);
}

export function getBedTypesAsArray(){
    return Object.keys(bedTypes);
}


//front end --> company name --> database

//retrive --> 
