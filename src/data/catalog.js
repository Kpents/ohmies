import referenceCatalog from './curriculum.json' with {type:'json'};
import {circuitsCourse} from './circuits-course.js';
import {powerCourse} from './power-course.js';
export default [circuitsCourse,powerCourse,...referenceCatalog];
