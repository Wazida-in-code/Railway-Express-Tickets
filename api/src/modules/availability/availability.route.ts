import express, { type Request, type Response } from 'express';

export const availabilityRouter = express.Router();

availabilityRouter.get('/', (req: Request, res: Response) => {
  res.send('Available Passangers!');
});


availabilityRouter.get('/events', (req, res) => {
    res.send({msg: 'Good'})
})


// mount the router on an app
