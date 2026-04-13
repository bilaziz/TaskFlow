import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
      required: [true, "Project description is required"],
      trim: true,
      maxlength: 2000,
    },
    startDate: {
      type: Date,
      required: [true, "Start date is required"],
    },
    endDate: {
      type: Date,
      required: [true, "End date is required"],
    },
    status: {
      type: String,
      enum: ["planned", "active", "completed", "on-hold"],
      default: "planned",
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true }
);

projectSchema.pre("validate", function validateDates(next) {
  if (this.startDate && this.endDate && this.endDate < this.startDate) {
    return next(new Error("End date cannot be earlier than start date"));
  }
  next();
});

const Project = mongoose.model("Project", projectSchema);

export default Project;
