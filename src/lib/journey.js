// Rewards are derived from learning evidence; no second progress store to drift.
export function dayNumber(at){const d=new Date(at);return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)}
export function journey(state,course,now=Date.now()){
  const today=dayNumber(now),sessions=state.sessions||[],attempts=state.attempts||[];
  const days=new Set([...sessions,...attempts].filter(a=>Number.isFinite(a.at)&&a.at<=now).map(a=>dayNumber(a.at)));
  let streak=0,cursor=days.has(today)?today:today-1;
  while(days.has(cursor--))streak++;
  const todaySessions=sessions.filter(s=>s.at<=now&&dayNumber(s.at)===today);
  const correct=new Set(attempts.filter(a=>a.correct&&a.at<=now&&dayNumber(a.at)===today).map(a=>a.lesson+':'+a.question));
  const reviewed=todaySessions.some(s=>attempts.some(a=>a.lesson===s.lesson&&a.at<s.at&&dayNumber(a.at)<today));
  const done=course.lessons.filter(id=>state.progress[id]?.completed).length;
  const modules=course.modules.filter(m=>m.lessons.every(id=>state.progress[id]?.completed));
  const quests=[{title:'Make a discovery',detail:'Finish one lesson, new or revisited.',value:Math.min(todaySessions.length,1),target:1},
    {title:'Connect the dots',detail:'Solve two different assessment checks.',value:Math.min(correct.size,2),target:2},
    {title:'Keep it connected',detail:'Finish a lesson you practised on an earlier day.',value:reviewed?1:0,target:1}];
  const badges=[{title:'First spark',detail:'Finish your first lesson.',earned:Object.values(state.progress).some(p=>p.completed),glyph:'✦'},
    {title:'Circuit explorer',detail:'Finish five circuits missions.',earned:done>=5,glyph:'↯'},
    {title:'Steady current',detail:'Practise on three consecutive days.',earned:bestRun(days)>=3,glyph:'☀'},
    ...course.modules.map((m,i)=>({title:m.title,detail:'Finish every mission in this chapter.',earned:modules.includes(m),glyph:String(i+1).padStart(2,'0')}))];
  return {streak,quests,badges,done,modules:modules.length,level:Math.floor(Math.max(0,state.xp)/120)+1,levelXP:Math.max(0,state.xp)%120};
}
function bestRun(days){let best=0,run=0,previous=-Infinity;for(const day of [...days].sort((a,b)=>a-b)){run=day===previous+1?run+1:1;best=Math.max(best,run);previous=day}return best}
export function missionStars(state,id){const p=state.progress[id];return p?.completed?2+(new Set((state.attempts||[]).filter(a=>a.lesson===id&&a.correct).map(a=>dayNumber(a.at))).size>=2?1:0):p?.correct?.length?1:0}
export function nextMission(state,course,current){const index=course.lessons.indexOf(current);return course.lessons.slice(index+1).find(id=>!state.progress[id]?.completed)||course.lessons.find(id=>!state.progress[id]?.completed)||null}
