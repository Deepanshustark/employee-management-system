import Employee from "../models/employee.model.js";
import Counter from "../models/counter.model.js";

// Generate IDs inside the employee-creation transaction so failed transactions
// do not leave a partially created employee or a mismatched counter.
export const generateEmployeeId = async (session) => {
  let counter = await Counter.findById("employeeId").session(session);

  // Initialise the sequence from any existing EMP### records when needed.
  if (!counter) {
    const existingIds = await Employee.find({
      employeeId: /^EMP\d+$/,
    })
      .select("employeeId")
      .session(session);

    const highestExistingNumber = existingIds.reduce((highest, employee) => {
      const value = Number(employee.employeeId.slice(3));
      return Number.isSafeInteger(value) ? Math.max(highest, value) : highest;
    }, 0);

    [counter] = await Counter.create(
      [{ _id: "employeeId", seq: highestExistingNumber }],
      { session }
    );
  }

  counter = await Counter.findOneAndUpdate(
    { _id: "employeeId" },
    { $inc: { seq: 1 } },
    { new: true, session }
  );

  return `EMP${String(counter.seq).padStart(3, "0")}`;
};
