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

    return res.status(201).json({
      email: user.email,
      name: user.name,
      id: user.id
    });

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
    const createdConnection = await ConnectionModel.create({
      fromUserId, toUserId,
      id: `c${cnt + 1}`
    })

    return res.status(201).json(
      {
        "id": createdConnection.id,
        "fromUserId": createdConnection.fromUserId,
        "toUserId": createdConnection.toUserId
      }
    );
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

    //isexists
    const connectionIsExists = await ConnectionModel.findOne({ id: connectionId.toString() });
    if (!connectionIsExists) {
      return res.status(404).json({ "error": "CONNECTION_NOT_FOUND", "message": "No connection request found with id c1" })
    }
    if (connectionIsExists.action != null) {
      return res.status(400).json({ "error": "INVALID_STATUS", "message": "Only pending connection requests can be responded to" })
    }

    if (fromUserId == connectionIsExists.fromUserId) {
      return res.status(403).json({ "error": "NOT_AUTHORIZED", "message": "Only the receiver of the connection request can respond to it" })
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

    return res.status(200).json(
      {
        "id": updatedConnection?.id,
        "fromUserId": updatedConnection?.fromUserId,
        "toUserId": updatedConnection?.toUserId,
        "status": `${updatedConnection?.action}ED`,
        "createdAt": updatedConnection?.createdAt,
        "acceptedAt": updatedConnection?.updatedAt
      }
    );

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

    return res.status(201).json({ "success": true, "message": "Rate created successfully" });
  } catch (error) {
    console.log(error)
    return res.status(500).json({ "error": "INTERNAL_ERROR", "message": "Something went wrong, please try again" })
  }
}

//interface type
interface IRoute{
  fromUserId: String,
  toUserId: String,
  via: String | null,
  price: Number,
  currency: String,
  transitDays: Number
}

//search a rate
const searchRate = async (req: Request, res: Response) => {
  try {
    const fromUserId = req.fromUserId;
    const { fromLocation, toLocation, date } = req.body;

    if (!fromLocation || !toLocation || !date) {
      return res.status(400).json({ "error": "VALIDATION_ERROR", "message": "fromLocation, toLocation and date are all required" })
    }

    const routes:Array<IRoute> = [];
    //get connection
    const connectionsWithFromId = await ConnectionModel.find({
      fromUserId,
      action : "ACCEPT"
    })

    const connectedUsers = connectionsWithFromId.map(connection => connection.toUserId);

    //direct routest A-B
    const directRoutes = await RateModel.find({
      validFrom: {
        $lte: date
      },
      validTo: {
        $gte: date
      },
      fromLocation, toLocation,
      $or: [
        {
          $and: [
            { type: "BUY" },
            { user: fromUserId }
          ]
        },
        {
          $and: [
            { type: "SELL" },
            {
              user: {
                $in: connectedUsers
              }
            }
          ]
        }
      ]
    })

    const modifyRoutes = directRoutes.map((route) => {
      const obj = route.toObject();
      return {
        fromUserId: fromUserId,
        toUserId: obj.user,
        fromLocation:fromLocation ?? "", toLocation: toLocation ?? "",
        via: null,
        price: obj.price,
        currency: obj.currency,
        transitDays: obj.transitDays
      }
    })

    routes.push(...modifyRoutes as IRoute[]);

    //A-X and X-B
    const xroutes = await RateModel.find({
      validFrom: {
        $lte: date
      },
      validTo: {
        $gte: date
      },
      fromLocation,
      toLocation: {
        $ne: toLocation
      },
      $or: [
        {
          $and: [
            { type: "BUY" },
            { user: fromUserId }
          ]
        },
        {
          $and: [
            { type: "SELL" },
            {
              user: {
                $in: connectedUsers
              }
            }
          ]
        }
      ]
    })


    // //tolocations
    const data = xroutes.map(async (route) => {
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

        fromLocation: newf,
        toLocation,
        $or: [
          {
            $and: [
              { type: "BUY" },
              { user: fromUserId }
            ]
          },
          {
            $and: [
              { type: "SELL" },
              {
                user: {
                  $in: connectedUsers
                }
              }
            ]
          }
        ]
      })

      if (nroute.length === 0) {
        return [];
      }


      const pobj = route.toObject();

      //loop on get data
      const mdata = nroute.map((nr) => {
        const obj = nr.toObject();
        return {
          fromUserId: fromUserId,
          toUserId: obj.user,
          via: obj.fromLocation,
          price: obj.price + pobj.price,
          currency: obj.currency,
          transitDays: obj.transitDays + pobj.transitDays,
        }
      })
      return mdata;

    });

    const fdata = (await Promise.all(data)).flat();
    console.log(fdata)
    routes.push(...fdata as IRoute[]);
  


    return res.status(200).json({
      results: routes.length == 1 ? routes[0] : routes
    })

  } catch (error) {
    return res.status(500).json({ "error": "INTERNAL_ERROR", "message": "Something went wrong, please try again" })
  }
}


export { CreateUser, createConnection, createRate, performActionConnection, searchRate }