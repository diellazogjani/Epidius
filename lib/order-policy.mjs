const transitions = {ne_pritje:['konfirmuar','refuzuar'],konfirmuar:['ne_pergatitje','refuzuar'],ne_pergatitje:['gati','refuzuar'],gati:['derguar','perfunduar'],derguar:['perfunduar'],perfunduar:[],refuzuar:[]};
/** @param {string} current @param {string} next */
export function canTransition(current,next){return Object.hasOwn(transitions,current)&&(current===next||transitions[current].includes(next));}
/** @param {boolean} authorized */
export function adminAllowed(authorized){return authorized===true;}
