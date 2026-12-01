import { trainCollection, type ITrain } from "./train.model.ts";


const loadAllTrains = async(): Promise<ITrain[]> => {
     const result = trainCollection.find();
    return result.toArray();
}

export default {
    loadAllTrains
}
