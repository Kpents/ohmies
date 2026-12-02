export const programmingLesson={
  id:'programming',title:'When a sensor makes a decision',course:'Introduction to Programming',courseId:'introduction-to-programming',level:'Year 1 foundations',duration:'10 min',color:'teal',
  question:'How can a few lines of code turn a sensor reading into an alarm decision?',
  concept:'A variable holds a value. An expression calculates a new value from existing ones. A comparison produces a Boolean: True or False. An if/else statement chooses a branch. In this fictional sensor model, temperature = voltage × 20 °C/V. The alarm is active when temperature is greater than or equal to a chosen limit. Trace assignment, calculation and comparison in that order.',
  equation:'T=20V_s,\\quad alarm=(T\\geq T_{limit})',
  prediction:{text:'The calculated temperature exactly equals the limit. With the condition temperature >= limit, which branch runs?',options:['The alarm-on branch','The alarm-off branch','Neither branch'],answer:0,explanation:'The >= comparison includes equality, so the condition is True. Changing it to > would change this boundary case.'},
  example:{text:'The input is 1.5 V, the model scale is 20 °C/V, and the limit is 35 °C. Trace the program.',steps:['Assign voltage = 1.5 and limit = 35.','Calculate temperature = 1.5 × 20 = 30 °C.','Evaluate 30 >= 35: False.','The else branch assigns alarm = False.','At 1.75 V, the same model reaches 35 °C and the alarm becomes True because equality is included.']},
  assessment:[{id:'temperature',text:'At 2 V with the model scale of 20 °C/V, calculated temperature (°C)?',answer:40,tolerance:.001,hint:'Trace the multiplication before evaluating the condition.'},{id:'alarm',text:'For that calculated temperature and a limit of 40 °C, is temperature >= limit True? Enter 1 for True or 0 for False.',answer:1,tolerance:0,hint:'Read both parts of >=: greater than or equal to.'}],
  reflection:'Which boundary value would you test to distinguish >= from >, and why can a boundary comparison change a program’s behavior?',
  refreshers:['Introduction to Electrical Engineering'],
  reference:{title:'Python tutorial: if statements',url:'https://docs.python.org/3/tutorial/controlflow.html#if-statements'}
};
