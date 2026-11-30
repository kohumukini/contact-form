export function validateForm(data) {
    const errors = []; 

    const validFormat = ["HTML", "Text"];
    const validMeeting = ["other", "work", "school", "event"]; 
    const firstName = String(data.fname ?? "").trim();
    const lastName = String(data.lname ?? "").trim();

    if (data["messaging-list"] === "true" && !validFormat.includes(data.format)) {
        errors.push("Email Format must be either HTML or Text");
    }

    if (!validMeeting.includes(data.meet)) {
        errors.push("Invalid meeting location specified");
    }

    if (!firstName) errors.push("First name must be provided"); 
    if (!lastName) errors.push("Last name must be provided");

    return errors;
}