import mongoose, { model, Schema } from "mongoose";

const UserSchema = new Schema({
  email: {
    type: String,
  },
  name: {
    type: String,
    required: true
  },
  id:{
    type:String,
    required: true
  }
});


const UserModel = mongoose.models.User ||  model('User', UserSchema);

//export
export {UserModel};