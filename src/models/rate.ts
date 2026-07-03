
import { model, Schema } from "mongoose";

const RateSchema = new Schema({
  type:{
    type:String,
    enum:['BUY', 'SELL'],
    required: true
  },
  fromLocation:{
    type:String,
    required: true
  },
  toLocation:{
    type:String,
    required: true
  },
  validFrom:{
    type:String,
    required: true
  },
  validTo:{
    type:String,
    required: true
  },
  price:{
    type:Number,
    required:true,
    min: 0
  },
  transitDays:{
    type:Number,
    required:true,
    min:0,
    integer: true
  },
  currency:{
    type:String,
    required: true
  },
  user:{
    type:String,
    ref: "User",
    required:true
  },
  
});


const RateModel = model('rate', RateSchema);

//export
export {RateModel};