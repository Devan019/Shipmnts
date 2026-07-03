import { Router } from "express";
import { middleware } from "../middleware.js";
import {  createConnection, performActionConnection } from "../controller/index.js";

const connectionRoute = Router();

//endpints
connectionRoute.post("/", middleware, createConnection);
connectionRoute.patch("/respond", middleware, performActionConnection);

export {connectionRoute};