import referenceCatalog from './curriculum.json' with {type:'json'};
import {circuitsCourse} from './circuits-course.js';
export default [circuitsCourse,...referenceCatalog];
