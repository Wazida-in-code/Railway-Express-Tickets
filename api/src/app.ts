import express, { type Express, type Request, type Response } from 'express';
import { availabilityRouter } from './modules/availability/availability.route.ts';

const app: Express = express();


app.use('/availability', availabilityRouter)


app.get('/', (req: Request, res: Response) => {
  res.send('Hello Passanger!');
});

// app.listen(3000);

export default app;