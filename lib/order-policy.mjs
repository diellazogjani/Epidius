const transitions = {ne_pritje:['konfirmuar','ne_pergatitje','refuzuar'],konfirmuar:['ne_pergatitje'],ne_pergatitje:['gati','derguar','perfunduar'],gati:['derguar','perfunduar'],derguar:['perfunduar'],perfunduar:[],refuzuar:[]};
/** @param {string} current @param {string} next */
export function canTransition(current,next){return Object.hasOwn(transitions,current)&&(current===next||transitions[current].includes(next));}
/** @param {boolean} authorized */
export function adminAllowed(authorized){return authorized===true;}
