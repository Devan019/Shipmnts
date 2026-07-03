import { Router } from "express";
import { middleware } from "../middleware.js";
import { createRate, searchRate } from "../controller/index.js";

const rateRouter = Router();

//endpints


rateRouter.post("/", middleware, createRate);
rateRouter.post("/search", middleware, searchRate);

export {rateRouter};