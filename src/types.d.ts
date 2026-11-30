export type CharacterId='pip'|'arc'|'nova'|'bram'|'rook';
export type AnimationState='idle'|'greeting'|'listening'|'thinking'|'speaking'|'reading'|'writing'|'experimenting'|'curious'|'surprised'|'celebrating'|'troubleshooting'|'resting'|'walking'|'studying'|'waving';
export interface Memory { id:string; text:string; source:'student'|'confirmed-ai'; updatedAt:number }
export interface AssessmentAttempt {lesson:string;question:string;correct:boolean;answer:number;at:number}
export interface Course {id:string;title:string;year:number;specialization:string|null;topics:string[];description:string;outcomes:string[];prerequisites:string[];lessons:string[];verification:string}
export interface TutorResponse {dialogue:string;explanation?:string;animation:AnimationState;equation?:string;followUp?:string;memoryProposal?:string;diagram?:{type:'series'|'divider';labels:string[]}}
export interface SimulationContext {id:'ohm'|'nodal'|'buck';parameters:Record<string,number>;results:Record<string,number|string|boolean|null>}
