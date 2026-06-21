import express from 'express';
import cors from 'cors';
import { config } from './config';
import { authRouter } from './routes/auth';
import { usersRouter } from './routes/users';
import { baselineRouter } from './routes/baseline';
import { activitiesRouter } from './routes/activities';
import { insightsRouter } from './routes/insights';
import { recommendationsRouter } from './routes/recommendations';
import { goalsRouter } from './routes/goals';
import { errorHandler } from './middleware/error';
import { apiLimiter, authLimiter } from './middleware/rateLimit';

export const app = express();

app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/auth', authLimiter, authRouter);
app.use(apiLimiter);
app.use('/users', usersRouter);
app.use('/baseline', baselineRouter);
app.use('/activities', activitiesRouter);
app.use('/insights', insightsRouter);
app.use('/recommendations', recommendationsRouter);
app.use('/goals', goalsRouter);

app.use(errorHandler);
