import {circuitsModels,modelPlot} from './circuits.js';
import {powerModels,powerPlot} from './power.js';
export const courseModels={...circuitsModels,...powerModels};
export const coursePlot=(id,p,r)=>powerModels[id]?powerPlot(id,p,r):modelPlot(id,p,r);
