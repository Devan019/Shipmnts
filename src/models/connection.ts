import { model, Schema } from "mongoose";

const ConnectionSchema = new Schema({
  fromUserId:{
    type:String,
    ref: "User",
    required:true
  },
  toUserId:{
    type:String,
    ref: "User",
    required: true
  },
  id:{
    type:String,
    required:true
  },
  action:{
    type:String,
    enum:['ACCEPT', 'REJECT'],
  }
}, {
  timestamps: true
});


const ConnectionModel = model('Connection', ConnectionSchema);

//export
export {ConnectionModel};