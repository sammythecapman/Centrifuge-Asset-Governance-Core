import { Router, type IRouter } from "express";
import healthRouter from "./health";
import reputationRouter from "./reputation";
import governanceRouter from "./governance";
import financeRouter from "./finance";
import historyRouter from "./history";
import valuesRouter from "./values";
import scorecardRouter from "./scorecard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(reputationRouter);
router.use(governanceRouter);
router.use(financeRouter);
router.use(historyRouter);
router.use(valuesRouter);
router.use(scorecardRouter);

export default router;
