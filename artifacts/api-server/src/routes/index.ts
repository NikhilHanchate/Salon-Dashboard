import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import salonsRouter from "./salons";
import bookingsRouter from "./bookings";
import servicesRouter from "./services";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(salonsRouter);
router.use(bookingsRouter);
router.use(servicesRouter);
router.use(dashboardRouter);

export default router;
