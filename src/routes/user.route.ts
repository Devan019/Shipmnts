import { Router } from "express";
import { CreateUser } from "../controller/index.js";

const userRouter = Router();

//endpints
userRouter.post("/", CreateUser);


export {userRouter};