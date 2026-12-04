import {courseModels as circuitsModels} from './course-models.js';
import {voiceFor} from './personality.js';

const lenses={
  pip:'Start with one change you could make in the virtual lab.',
  arc:'Sketch the known quantities and leave a blank for the unknown.',
  nova:'Take just the first step; we can build from there.',
  bram:'List the knowns, the unknown, and their SI units.',
  rook:'Make a prediction you can defend before reaching for a number.'
};
const prompts={
  programming:{hint:'Trace assignment, then the multiplication, then the comparison. Read the equality part of the operator carefully.',question:'What Boolean value does the condition produce at the boundary?',challenge:'A fictional sensor uses temperature = voltage × 20. At 1.2 V with a 25 °C limit, trace temperature and alarm for the condition temperature >= limit.',experiment:'Hold the limit fixed. Move sensor voltage just below, exactly onto, and just above the threshold, and compare the chosen branch.',teach:'Explain how a numerical expression differs from a Boolean comparison.',check:'Check the variable assignments and units first, then test a value below, at, and above the threshold.'},
  calculus:{hint:'Write the charge function and identify the instant or interval of interest. Differentiate for instantaneous current; use a difference quotient for an interval.',question:'Are you finding a tangent slope or a secant slope?',challenge:'Charge is q(t) = 0.004t² C. Find the instantaneous current at 3 s and state its units.',experiment:'Hold the coefficient and time fixed. Reduce the forward interval and compare average and instantaneous current.',teach:'Explain why average current and instantaneous current need not be equal.',check:'Check that charge is in coulombs and time in seconds. Distinguish differentiation from dividing a charge difference by elapsed time.'},
  linear:{hint:'Add the two equations and look for the variable that cancels. Keep both original equations for verification.',question:'Which variable disappears when you add these equations?',challenge:'Solve x + y = 12 and x − y = 6, then verify the pair in both equations.',experiment:'Hold the difference fixed and increase the sum. Predict how the intersection moves before changing the slider.',teach:'Explain why a solution must satisfy both equations at once.',check:'Check the sign before y in the second equation. Substitute your pair into each original equation separately.'},
  capacitor:{hint:'Convert capacitance to farads. Identify whether you need plate charge or stored energy before choosing a relationship.',question:'Does the requested quantity depend linearly or quadratically on voltage?',challenge:'An ideal 50 µF capacitor is at 4 V. Find plate-charge magnitude in coulombs and stored energy in joules.',experiment:'Hold capacitance fixed and double voltage. Compare the changes in plate charge and energy.',teach:'Explain why doubling voltage affects charge and energy by different factors.',check:'Convert microfarads to farads, and include the factor one half when calculating stored energy.'},
  ohm:{
    hint:'Keep voltage and resistance separate. Choose the relationship connecting them to current before substituting any numbers.',
    question:'Which quantity are you solving for, and how would you rearrange the relationship?',
    challenge:'An ideal 8 V DC source is connected across a 4 Ω ohmic resistor. Find the current and resistor power, stating your assumptions.',
    experiment:'Hold voltage fixed. Predict what changing only resistance will do to current, then test your prediction with the slider.',
    teach:'Explain how resistance affects current when voltage stays fixed, and name the assumption that lets us use Ohm’s law.',
    check:'Check the voltage across the resistor, the resistance in ohms, and the units of your current. Then check whether your power calculation uses that same current.'
  },
  nodal:{
    hint:'Choose ground and label the unknown node voltages. For one node, express each outgoing branch current using the voltage difference across its resistor.',
    question:'What outgoing-current equation would you write at node A?',
    challenge:'Node A connects to a 10 V source through 1 kΩ and to ground through 2 kΩ. Write a KCL equation at A and use it to find the node voltage.',
    experiment:'Keep the source fixed and change one resistor. Predict which node voltage will change, then compare the solver result and KCL residuals.',
    teach:'Explain how a branch current follows from two node voltages, and why the signed currents at a node must balance.',
    check:'Check your ground reference and current directions. Every branch needs the voltage difference between its two ends divided by its resistance; use one sign convention consistently.'
  },
  buck:{
    hint:'State the steady-state model and check whether continuous conduction is valid before using the CCM output relationship.',
    question:'Which inductor-current condition must hold for the CCM model to apply?',
    challenge:'For an ideal buck converter assumed to operate in steady-state CCM, the input is 15 V and duty cycle is 0.4. Find the output voltage and explain what must be checked before trusting that assumption.',
    experiment:'Change only inductance. Predict how the current ripple changes, then inspect the minimum current before using a CCM output estimate.',
    teach:'Explain why average inductor voltage is zero in steady state, and why reaching zero current changes which model we can use.',
    check:'Check duty cycle as a fraction, frequency in hertz, and inductance in henries. Verify minimum inductor current before accepting a CCM result.'
  }
};

// Prepared prompts never grade free-form work or return an assessment answer.
export function localLearningResponse(context){
  const id=context.simulation?.id||context.lesson?.id;
  const definition=circuitsModels[id];
  const prompt=prompts[id]||(definition?{hint:'State your references and unknowns. '+definition.topology.join(' '),question:'Which governing equation would you write first, and which model assumption must you check?',challenge:'Use the active lab to change one parameter. Predict the direction of the result, then defend the prediction before reading the calculator.',check:'Show your signed equations and SI-unit conversions. Verify the solution in the original equations and check the operating-region assumptions.',teach:'Explain the governing relationship and one limitation of '+definition.name+'.'}:null);
  const mode=context.mode||'Explain';
  const assessment=context.lesson?.step===5;
  if(!assessment&&['Explain','Lab partner'].includes(mode))return null;
  const lens=lenses[context.partner]||lenses.nova;
  let explanation,followUp;
  if(assessment||mode==='Guide me'){
    explanation=`${lens}\n\n${prompt?.hint||'Identify the known quantities, the unknown, and the governing relationship. Open a showcase lab for a more specific prepared hint.'}`;
    followUp=prompt?.question||'What is the first relationship you would write down?';
  }else if(mode==='Challenge me'||mode==='Exam preparation'){
    explanation=(mode==='Exam preparation'?'Practice question, not a real exam paper.\n\n':'')+(prompt||prompts.ohm).challenge;
    followUp='What is your first step? Share your reasoning before checking the lab.';
  }else if(mode==='Check my work'){
    explanation=`${lens}\n\n${prompt?.check||'Show the original question, your assumptions, and one line of working with units.'}\n\nThe local guide offers a prepared checklist; it cannot grade a free-form solution.`;
    followUp='Can you share the first step you are unsure about?';
  }else if(mode==='Teach it back'){
    explanation=prompt?.teach||'Choose an idea from one of the available labs. Explain it in your own words, using an example and one model assumption.';
    followUp='How would you explain that to a course mate?';
  }else if(mode==='Study together'){
    explanation=`${lens}\n\nChoose one small goal: make a prediction, run an experiment, or explain a result. The workshop timer is optional; the local guide does not monitor you while you work.`;
    followUp='Which one would you like to finish in this session?';
  }else return null;
  return {dialogue:voiceFor(context.partner).opening,explanation,followUp,animation:'curious'};
}

export function localExperimentPrompt(id){return prompts[id]?.experiment||''}
