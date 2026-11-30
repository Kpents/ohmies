export const diagnosticQuestions=[
{id:'algebra',question:'For an ohmic resistor, V = IR. Which expression gives R?',options:['R = V/I','R = I/V','R = VI'],answer:0,reason:'Divide both sides of V = IR by I (for I ≠ 0).',course:'introduction-to-electrical-engineering'},
{id:'laplace',question:'What is the Laplace transform of dx/dt, including initial conditions?',options:['sX(s)','sX(s) − x(0⁻)','X(s)/s'],answer:1,reason:'The unilateral Laplace derivative rule is sX(s) − x(0⁻). Zero initial conditions are an additional assumption.',course:'signals-and-systems'},
{id:'matrix',question:'A linear circuit produces two independent equations in two unknown node voltages. What tool naturally solves them together?',options:['A matrix linear-system solve','A Fourier spectrum alone','A dimensional conversion alone'],answer:0,reason:'A conductance matrix and source vector express the simultaneous linear equations.',course:'linear-algebra'}
];
