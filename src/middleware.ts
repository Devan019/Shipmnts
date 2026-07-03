import type { NextFunction, Request, Response } from "express";


const middleware = (req:Request, res:Response, next: NextFunction) => {
  const fromUserId =  req.headers.current_user_id
  if(!fromUserId){
    return res.status(404).json({"ERROR":"MISSING"})
  }

  const uid = Array.isArray(fromUserId) ? fromUserId[0]: fromUserId;
  if(uid){
    req.fromUserId = uid;
  }
  next();
}

export {middleware}