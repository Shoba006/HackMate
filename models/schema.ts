import { Schema, model, models } from 'mongoose';

const UserSchema = new Schema({
  name: String,
  uid: { type: String, unique: true },
  email: String,
  phone: String,
  dept: String,
  year: String,
  points: { type: Number, default: 0 },
});

const TeamSchema = new Schema({
  leaderId: { type: Schema.Types.ObjectId, ref: 'User' },
  hackathonName: String,
  problemStatement: String,
  rolesOpen: [String], 
  deadline: Date,
  status: { type: String, default: 'open' },
});

const ApplicationSchema = new Schema({
  applicantId: { type: Schema.Types.ObjectId, ref: 'User' },
  teamId: { type: Schema.Types.ObjectId, ref: 'Team' },
  role: String,
  rating: Number, 
  description: String,
  status: { type: String, default: 'pending' }, 
});

export const User = models.User || model('User', UserSchema);
export const Team = models.Team || model('Team', TeamSchema);
export const Application = models.Application || model('Application', ApplicationSchema);