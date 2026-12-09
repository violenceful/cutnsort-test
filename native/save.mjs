// Native save journal. No dependencies; independently testable with fake adapters.
export const SAVE_KEY='cut-sort-v5.0';
export const JOURNAL_KEY='cut-sort-native-snapshot-v1';
export function validRaw(raw){try{let p=JSON.parse(raw);return p?.v===1&&Number.isInteger(p.coins)&&p.coins>=0&&Number.isInteger(p.worldNext)&&p.worldNext>=0;}catch{return false;}}
export function decodeJournal(value){try{const p=JSON.parse(value);return Number.isSafeInteger(p.rev)&&p.rev>=1&&validRaw(p.raw)?p:null;}catch{return null;}}
export async function makeSaveJournal({preferences,local,onError=()=>{}}){
  const getLocal=k=>{try{return local.getItem(k);}catch{return null;}};
  const setLocal=(k,v)=>{try{local.setItem(k,v);return true;}catch{return false;}};
  // Refuse to initialize if native read failed: do not overwrite an unknown existing save.
  const nativeValue=(await preferences.get({key:JOURNAL_KEY})).value;
  const n=decodeJournal(nativeValue), l=decodeJournal(getLocal(JOURNAL_KEY));
  const legacy=getLocal(SAVE_KEY)||getLocal('cut-sort-v4.1');
  let latest=n&&(!l||n.rev>=l.rev)?n:l;
  if(!latest&&nativeValue!==null)throw new Error('Invalid native save journal');
  let raw=latest?.raw||(validRaw(legacy)?legacy:null),rev=latest?.rev||0, pending=null, running=null, lastError=null;
  if(raw)setLocal(SAVE_KEY,raw);
  function flush(){
    if(running)return running;
    if(!pending)return Promise.resolve(!lastError);
    running=(async()=>{while(pending){const item=pending;pending=null;try{await preferences.set({key:JOURNAL_KEY,value:JSON.stringify(item)});lastError=null;}catch(e){lastError=e;if(!pending)pending=item;onError(e);return false;}}return true;})().finally(()=>{running=null;});
    return running;
  }
  function save(value){if(!validRaw(value))throw new Error('Invalid save snapshot');const item={rev:++rev,raw:value};raw=value;setLocal(JOURNAL_KEY,JSON.stringify(item));pending=item;void flush();}
  if(latest&&(!n||latest.rev>n.rev)){pending=latest;void flush();}
  return {initialSave:raw,save,flush,status:()=>({revision:rev,pending:!!pending||!!running,error:!!lastError})};
}
