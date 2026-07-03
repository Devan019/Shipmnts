import type { Request, Response } from "express";
import { UserModel } from "../models/user.js";
import { ConnectionModel } from "../models/connection.js";
import { RateModel } from "../models/rate.js";



//create user contoller
const CreateUser = async (req: Request, res: Response) => {
  try {
    const { email, name } = req.body;
    if (!email || !name) {
      return res.status(400).json({ "error": "VALIDATION_ERROR", "message": "name and email are required" });
    }

    //check email exists
    const isPresent = await UserModel.findOne({
      email
    })
    if (isPresent) {
      return res.status(409).json({ "error": "EMAIL_ALREADY_EXISTS", "message": "A user with this email already exists" }
      );
    }

    //add user
    const count = await UserModel.countDocuments();

    const user = await UserModel.create({
      email, name,
      id: `u${count + 1}`
    })

    return res.status(201).json({ "message": "user is created" , user});

  } catch (error) {
    console.log(error)
    return res.status(500).json({ "error": error, "message": "Something went wrong, please try again" })
  }
}

//connection create
const createConnection = async (req: Request, res: Response) => {
  try {
    const fromUserId = req.fromUserId;
    const { toUserId } = req.body

    //validation
    if (!toUserId) {
      return res.status(400).json({ "error": "VALIDATION_ERROR", "message": "toUserId is required" })
    }

    //self connect
    if (fromUserId === toUserId) {
      return res.status(400).json({ "error": "VALIDATION_ERROR", "message": "A user cannot connect with themselves" })
    }

    //check user
    const isUserExists = await UserModel.findOne({
      id: toUserId.toString()
    })

    if (!isUserExists) {
      return res.status(404).json({ "error": "USER_NOT_FOUND", "message": "No user found with id u2" })
    }

    //check connection
    const isConnectionExists = await ConnectionModel.findOne({
      fromUserId, toUserId
    })

    if (isConnectionExists) {
      return res.status(409).json({ "error": "ALREADY_CONNECTED", "message": "These users are already connected" })
    }

    const cnt = await ConnectionModel.countDocuments();

    //create connection
    await ConnectionModel.create({
      fromUserId, toUserId,
      id: `c${cnt + 1}`
    })

    return res.status(201).json({ "message": "connection is created" });
  } catch (error) {
    console.log(error)
    return res.status(500).json({ "error": "INTERNAL_ERROR", "message": "Something went wrong, please try again" })
  }
}

//connection action
const performActionConnection = async (req: Request, res: Response) => {
  try {
    const fromUserId = req.fromUserId;
    const { connectionId, action } = req.body;
  console.log(connectionId, action)
    if (!connectionId || !action) {
      return res.status(400).json({ "error": "VALIDATION_ERROR", "message": "connectionId and action are required" })
    }

    if (action != 'ACCEPT' && action != 'REJECT') {
      return res.status(400).json({ "error": "VALIDATION_ERROR", "message": "action must be either ACCEPT or REJECT" })
    }

    //     400 { "error": "INVALID_STATUS", "message": "Only pending connection requests can be responded to" }
    // 403 { "error": "NOT_AUTHORIZED", "message": "Only the receiver of the connection request can respond to it" }

    //isexists
    const connectionIsExists = await ConnectionModel.findOne({ id: connectionId.toString() });
    console.log(connectionIsExists, "exists")
    if (!connectionIsExists) {
      return res.status(404).json({ "error": "CONNECTION_NOT_FOUND", "message": "No connection request found with id c1" })
    }

    //add action
    const updatedConnection = await ConnectionModel.findOneAndUpdate(
      { id: connectionId },
      {
        $set: {
          action: action
        }
      },
      {
        new: true
      }
    )

    return res.status(200).json(updatedConnection);

  } catch (error) {
    console.log(error)
    return res.status(500).json({ "error": "INTERNAL_ERROR", "message": "Something went wrong, please try again" })
  }
}


//create rate
const createRate = async (req: Request, res: Response) => {
  try {
    const fromUserId = req.fromUserId;
    const { type, fromLocation, toLocation, validFrom, validTo, price, currency, transitDays } = req.body;


    if (type != 'BUY' && type != 'SELL') {
      return res.status(400).json({ "error": "VALIDATION_ERROR", "message": "type must be either BUY or SELL" })
    }


    const priceValue = Number(price);
    if (priceValue <= 0) {
      return res.status(400).json({ "error": "VALIDATION_ERROR", "message": "price must be greater than 0" })
    }

    const transitDaysValue = Number(transitDays);
    if (transitDaysValue <= 0) {
      return res.status(400).json({ "error": "VALIDATION_ERROR", "message": "transitDays must be greater than 0" }
      );
    }

    //add rate
    await RateModel.create({
      type, fromLocation, toLocation, validFrom, validTo, price, currency, transitDays,
      user: fromUserId
    })

    return res.status(200).json({ "success": true, "message": "Rate created successfully" });
  } catch (error) {
    console.log(error)
    return res.status(500).json({ "error": "INTERNAL_ERROR", "message": "Something went wrong, please try again" })
  }
}

//search a rate
const searchRate = async (req: Request, res: Response) => {
  try {
    const fromUserId = req.fromUserId;
    const { fromLocation, toLocation, date } = req.body;

    if (!fromLocation || !toLocation || !date) {
      return res.status(400).json({ "error": "VALIDATION_ERROR", "message": "fromLocation, toLocation and date are all required" })
    }

    const routes = [];
    //direct routest A-B
    const directRoutes = await RateModel.find({
      validFrom: {
        $lte: date
      },
      validTo: {
        $gte: date
      },
      type: 'SELL',
      user: {
        $ne: fromUserId
      },
      fromLocation, toLocation
    })

    routes.push(directRoutes);

    //A-X and X-B
    const xroutes = await RateModel.find({
      validFrom: {
        $lte: date
      },
      validTo: {
        $gte: date
      },
      type: 'SELL',
      user: {
        $ne: fromUserId
      },
      fromLocation
    })

    //tolocations
    xroutes.forEach(async (route) => {
      const newf = route.toLocation;

      //find 
      const nroute = await RateModel.find({
        validFrom: {
          $lte: date
        },
        validTo: {
          $gte: date
        },
        type: 'SELL',
        user: {
          $ne: fromUserId
        },
        fromLocation: newf,
        toLocation
      })

      if (nroute) {
        routes.push(nroute)
      }
    })

    return res.status(200).json({
      result: routes
    })

  } catch (error) {
    return res.status(500).json({ "error": "INTERNAL_ERROR", "message": "Something went wrong, please try again" })
  }
}


export { CreateUser, createConnection, createRate, performActionConnection, searchRate }