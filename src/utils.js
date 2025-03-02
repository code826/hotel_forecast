import moment from 'moment';
export function generateDateArray(startDate, endDate) {
    const dates = [];
    let currentDate = moment(startDate);
  
    while (currentDate.isSameOrBefore(moment(endDate))) {
      dates.push(currentDate.format("YYYY-MM-DD")); // Format as needed
      currentDate.add(1, "day"); // Move to the next day
    }
  
    return dates;
  }

export function isDateInRange(date, start_date, end_date) {
    return moment(date).isBetween(moment(start_date), moment(end_date), undefined, "[]");
}

export function getKeyValuePairForSelectFromArray(data){
  let resp = {};
  for(let i = 0;i<data.length;i++){
    resp[data[i]] = toCamelCaseFormat(data[i]);
  }
  return resp;
}

function toCamelCaseFormat(str) {
  str = String(str);
  return str
    .replace(/([a-z])([A-Z])/g, "$1 $2") // Convert camelCase to space-separated
    .replace(/[_-]/g, " ") // Convert snake_case & kebab-case to spaces
    .replace(/\b\w/g, (char) => char.toUpperCase()); // Capitalize each word
}